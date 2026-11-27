import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_CONFIG_NAMESPACE, type AppConfig } from '../../config/app.config.js';
import { DEFAULT_CATALOG_LOCALE, messageCatalog, type MessageKey } from './message-catalog.js';
import type { Translator } from './translator.port.js';

@Injectable()
export class CatalogTranslator implements Translator {
  constructor(private readonly config: ConfigService) {}

  translate(key: MessageKey, locale: string, params: Record<string, string | number> = {}): string {
    const app = this.config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
    const template =
      messageCatalog[locale]?.[key] ??
      messageCatalog[app.defaultLocale]?.[key] ??
      messageCatalog[DEFAULT_CATALOG_LOCALE][key];

    return template.replace(/\{\{(\w+)\}\}/g, (placeholder, name: string) => {
      const value = params[name];
      return value === undefined ? placeholder : String(value);
    });
  }
}
