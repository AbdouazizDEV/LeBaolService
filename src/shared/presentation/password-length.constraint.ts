import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ValidatorConstraint, type ValidatorConstraintInterface } from 'class-validator';
import { AUTH_CONFIG_NAMESPACE, type AuthConfig } from '../../config/auth.config.js';

@ValidatorConstraint({ name: 'passwordLength', async: false })
@Injectable()
export class PasswordLengthConstraint implements ValidatorConstraintInterface {
  constructor(private readonly config: ConfigService) {}

  validate(value: unknown): boolean {
    if (typeof value !== 'string') {
      return false;
    }

    const auth = this.config.getOrThrow<AuthConfig>(AUTH_CONFIG_NAMESPACE);
    return value.length >= auth.password.minLength && value.length <= auth.password.maxLength;
  }
}
