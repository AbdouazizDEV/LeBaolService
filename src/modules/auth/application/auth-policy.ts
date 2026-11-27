import { ConfigService } from '@nestjs/config';
import { APP_CONFIG_NAMESPACE, type AppConfig } from '../../../config/app.config.js';
import { AUTH_CONFIG_NAMESPACE, type AuthConfig } from '../../../config/auth.config.js';

export const AUTH_POLICY = Symbol('AUTH_POLICY');

export interface AuthPolicy {
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
  otpTtlSeconds: number;
  otpMaxAttempts: number;
  otpCodeLength: number;
  passwordMinLength: number;
  passwordMaxLength: number;
  defaultLocale: string;
  supportedLocales: readonly string[];
  appName: string;
}

export function createAuthPolicy(config: ConfigService): AuthPolicy {
  const auth = config.getOrThrow<AuthConfig>(AUTH_CONFIG_NAMESPACE);
  const app = config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
  return {
    accessTtlSeconds: auth.jwt.accessTtlSeconds,
    refreshTtlSeconds: auth.jwt.refreshTtlSeconds,
    otpTtlSeconds: auth.otp.ttlSeconds,
    otpMaxAttempts: auth.otp.maxAttempts,
    otpCodeLength: auth.otp.codeLength,
    passwordMinLength: auth.password.minLength,
    passwordMaxLength: auth.password.maxLength,
    defaultLocale: app.defaultLocale,
    supportedLocales: app.supportedLocales,
    appName: app.name,
  };
}
