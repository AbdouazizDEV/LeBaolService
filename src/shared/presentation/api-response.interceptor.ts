import {
  type CallHandler,
  type ExecutionContext,
  Inject,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { map, type Observable } from 'rxjs';
import { APP_CONFIG_NAMESPACE, type AppConfig } from '../../config/app.config.js';
import type { MessageKey } from '../i18n/message-catalog.js';
import { TRANSLATOR, type Translator } from '../i18n/translator.port.js';
import { API_MESSAGE } from './api-message.decorator.js';
import { resolveRequestLocale } from './request-locale.js';

interface RequestWithLocale extends Request {
  user?: { locale?: string };
}

@Injectable()
export class ApiResponseInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    @Inject(TRANSLATOR) private readonly translator: Translator,
    private readonly config: ConfigService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const messageKey = this.reflector.get<MessageKey | undefined>(
      API_MESSAGE,
      context.getHandler(),
    );
    const request = context.switchToHttp().getRequest<RequestWithLocale>();
    const app = this.config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
    const userLocale = request.user?.locale;
    const locale =
      userLocale && app.supportedLocales.includes(userLocale)
        ? userLocale
        : resolveRequestLocale(
            request.header('accept-language'),
            app.supportedLocales,
            app.defaultLocale,
          );

    return next.handle().pipe(
      map((data: unknown) => ({
        success: true,
        data,
        ...(messageKey ? { message: this.translator.translate(messageKey, locale) } : {}),
      })),
    );
  }
}
