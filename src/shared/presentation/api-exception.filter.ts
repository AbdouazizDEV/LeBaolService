import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { ErrorCode } from '../../common/constants/error-codes.js';
import { APP_CONFIG_NAMESPACE, type AppConfig } from '../../config/app.config.js';
import { AppException } from '../domain/app.exception.js';
import type { MessageKey } from '../i18n/message-catalog.js';
import { TRANSLATOR, type Translator } from '../i18n/translator.port.js';
import { resolveRequestLocale } from './request-locale.js';

interface RequestWithLocale extends Request {
  user?: { locale?: string };
}

@Catch()
@Injectable()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  constructor(
    @Inject(TRANSLATOR) private readonly translator: Translator,
    private readonly config: ConfigService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<RequestWithLocale>();
    const locale = this.localeOf(request);

    if (exception instanceof AppException) {
      this.send(
        response,
        exception.status,
        exception.code,
        exception.messageKey,
        locale,
        exception.params,
        exception.details,
      );
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const mapped = mapHttpStatus(status);
      this.send(
        response,
        status,
        mapped.code,
        mapped.messageKey,
        locale,
        {},
        httpDetails(exception),
      );
      return;
    }

    this.logger.error(exception instanceof Error ? exception.stack : 'Erreur inconnue');
    this.send(
      response,
      HttpStatus.INTERNAL_SERVER_ERROR,
      ErrorCode.INTERNAL_ERROR,
      'common.internal_error',
      locale,
    );
  }

  private localeOf(request: RequestWithLocale): string {
    const app = this.config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
    const userLocale = request.user?.locale;
    if (userLocale && app.supportedLocales.includes(userLocale)) {
      return userLocale;
    }

    return resolveRequestLocale(
      request.header('accept-language'),
      app.supportedLocales,
      app.defaultLocale,
    );
  }

  private send(
    response: Response,
    status: number,
    code: string,
    messageKey: MessageKey,
    locale: string,
    params: Record<string, string | number> = {},
    details: unknown = null,
  ): void {
    response.status(status).json({
      success: false,
      error: {
        code,
        message: this.translator.translate(messageKey, locale, params),
        details,
      },
    });
  }
}

const httpErrors: Record<number, { code: string; messageKey: MessageKey }> = {
  [HttpStatus.BAD_REQUEST]: { code: ErrorCode.BAD_REQUEST, messageKey: 'common.bad_request' },
  [HttpStatus.UNAUTHORIZED]: { code: ErrorCode.UNAUTHORIZED, messageKey: 'common.unauthorized' },
  [HttpStatus.FORBIDDEN]: { code: ErrorCode.FORBIDDEN, messageKey: 'common.forbidden' },
  [HttpStatus.NOT_FOUND]: { code: ErrorCode.NOT_FOUND, messageKey: 'common.not_found' },
  [HttpStatus.CONFLICT]: { code: ErrorCode.CONFLICT, messageKey: 'common.conflict' },
  [HttpStatus.UNPROCESSABLE_ENTITY]: {
    code: ErrorCode.VALIDATION_FAILED,
    messageKey: 'common.validation_failed',
  },
  [HttpStatus.TOO_MANY_REQUESTS]: {
    code: ErrorCode.RATE_LIMITED,
    messageKey: 'common.rate_limited',
  },
};

function mapHttpStatus(status: number): { code: string; messageKey: MessageKey } {
  return (
    httpErrors[status] ?? { code: ErrorCode.INTERNAL_ERROR, messageKey: 'common.internal_error' }
  );
}

function httpDetails(exception: HttpException): unknown {
  const body: unknown = exception.getResponse();
  if (typeof body !== 'object' || body === null || !('message' in body)) {
    return null;
  }

  return { message: body.message };
}
