import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ValidatorConstraint, type ValidatorConstraintInterface } from 'class-validator';
import { APP_CONFIG_NAMESPACE, type AppConfig } from '../../config/app.config.js';

@ValidatorConstraint({ name: 'supportedLocale', async: false })
@Injectable()
export class SupportedLocaleConstraint implements ValidatorConstraintInterface {
  constructor(private readonly config: ConfigService) {}

  validate(value: unknown): boolean {
    if (typeof value !== 'string') {
      return false;
    }

    const app = this.config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
    return app.supportedLocales.includes(value);
  }
}
