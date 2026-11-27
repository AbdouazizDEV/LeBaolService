import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap/configure-app.js';
import {
  APP_CONFIG_NAMESPACE,
  resolveGlobalPrefix,
  type AppConfig,
} from '../src/config/app.config.js';
import { SWAGGER_CONFIG_NAMESPACE, type SwaggerConfig } from '../src/config/swagger.config.js';

function httpServerOf(app: INestApplication): App {
  const server: unknown = app.getHttpServer();
  if (typeof server !== 'object' || server === null) {
    throw new Error('Serveur HTTP indisponible');
  }

  return server as App;
}

describe('Application (e2e)', () => {
  let app: NestExpressApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/v1 returns the configured metadata', async () => {
    const config = app.get(ConfigService);
    const appConfig = config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);

    await request(httpServerOf(app))
      .get(`/${resolveGlobalPrefix(appConfig)}`)
      .expect(200)
      .expect({
        success: true,
        data: {
          name: appConfig.name,
          environment: appConfig.nodeEnv,
          apiVersion: appConfig.apiVersion,
        },
      });
  });

  it('serves the OpenAPI document', async () => {
    const swaggerConfig = app
      .get(ConfigService)
      .getOrThrow<SwaggerConfig>(SWAGGER_CONFIG_NAMESPACE);

    await request(httpServerOf(app)).get(`/${swaggerConfig.path}-json`).expect(200);
  });
});
