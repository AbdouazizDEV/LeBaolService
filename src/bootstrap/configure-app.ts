import { HttpStatus, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { useContainer, type ValidationError } from 'class-validator';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import type { Server } from 'node:http';
import { ErrorCode } from '../common/constants/error-codes.js';
import { APP_CONFIG_NAMESPACE, resolveGlobalPrefix, type AppConfig } from '../config/app.config.js';
import { HTTP_CONFIG_NAMESPACE, type HttpConfig } from '../config/http.config.js';
import { SECURITY_CONFIG_NAMESPACE, type SecurityConfig } from '../config/security.config.js';
import { SWAGGER_CONFIG_NAMESPACE, type SwaggerConfig } from '../config/swagger.config.js';
import { AppModule } from '../app.module.js';
import { AppException } from '../shared/domain/app.exception.js';
import { flattenValidationErrors } from '../shared/presentation/flatten-validation-errors.js';

export function configureApp(app: NestExpressApplication): void {
  const config = app.get(ConfigService);
  const appConfig = config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
  const httpConfig = config.getOrThrow<HttpConfig>(HTTP_CONFIG_NAMESPACE);
  const securityConfig = config.getOrThrow<SecurityConfig>(SECURITY_CONFIG_NAMESPACE);
  const swaggerConfig = config.getOrThrow<SwaggerConfig>(SWAGGER_CONFIG_NAMESPACE);

  app.setGlobalPrefix(resolveGlobalPrefix(appConfig));
  app.set('trust proxy', httpConfig.trustProxy);
  app.use(
    helmet({
      contentSecurityPolicy: httpConfig.helmetContentSecurityPolicy ? undefined : false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.enableCors({
    origin: securityConfig.corsOrigins,
    credentials: securityConfig.corsCredentials,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Accept',
      'Authorization',
      'Content-Type',
      'Origin',
      'X-Requested-With',
      'X-Request-Id',
    ],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 86_400,
  });
  useContainer(app.select(AppModule), { fallbackOnErrors: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors: ValidationError[]) =>
        new AppException({
          code: ErrorCode.VALIDATION_FAILED,
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          messageKey: 'common.validation_failed',
          details: flattenValidationErrors(errors),
        }),
    }),
  );
  applyHttpTimeouts(app.getHttpServer(), httpConfig);

  if (swaggerConfig.enabled) {
    setupSwagger(app, appConfig, swaggerConfig);
  }
}

function applyHttpTimeouts(server: unknown, httpConfig: HttpConfig): void {
  if (!isHttpServer(server)) {
    return;
  }

  server.keepAliveTimeout = httpConfig.keepAliveTimeoutMs;
  server.headersTimeout = httpConfig.headersTimeoutMs;
}

function isHttpServer(server: unknown): server is Server {
  return (
    typeof server === 'object' &&
    server !== null &&
    'keepAliveTimeout' in server &&
    'headersTimeout' in server
  );
}

function setupSwagger(
  app: NestExpressApplication,
  appConfig: AppConfig,
  swaggerConfig: SwaggerConfig,
): void {
  if (swaggerConfig.user && swaggerConfig.password) {
    app.use(`/${swaggerConfig.path}`, basicAuth(swaggerConfig.user, swaggerConfig.password));
  }

  const builder = new DocumentBuilder()
    .setTitle(appConfig.name)
    .setDescription(swaggerConfig.description)
    .setVersion(appConfig.apiVersion)
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: "Jeton d'accès JWT",
      },
      'access-token',
    );

  if (swaggerConfig.serverUrl) {
    builder.addServer(swaggerConfig.serverUrl);
  }

  SwaggerModule.setup(swaggerConfig.path, app, SwaggerModule.createDocument(app, builder.build()));
}

function basicAuth(user: string, password: string) {
  return (request: Request, response: Response, next: NextFunction): void => {
    const header = request.headers.authorization;
    const encoded = header?.startsWith('Basic ') ? header.slice('Basic '.length) : undefined;
    const decoded = encoded ? Buffer.from(encoded, 'base64').toString('utf8') : undefined;
    const separator = decoded?.indexOf(':') ?? -1;
    const givenUser = separator >= 0 ? decoded?.slice(0, separator) : undefined;
    const givenPassword = separator >= 0 ? decoded?.slice(separator + 1) : undefined;

    if (givenUser === user && givenPassword === password) {
      next();
      return;
    }

    response.setHeader('WWW-Authenticate', 'Basic');
    response.sendStatus(401);
  };
}
