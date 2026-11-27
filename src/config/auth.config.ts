import type { Environment } from './env.schema.js';

export const AUTH_CONFIG_NAMESPACE = 'auth';

export interface AuthConfig {
  jwt: {
    accessSecret: string;
    accessTtlSeconds: number;
    refreshSecret: string;
    refreshTtlSeconds: number;
    issuer: string;
    audience: string;
  };
  otp: {
    ttlSeconds: number;
    maxAttempts: number;
    codeLength: number;
  };
  argon2: {
    memoryCost: number;
    timeCost: number;
    parallelism: number;
  };
  password: {
    minLength: number;
    maxLength: number;
  };
  tokenPepper: string;
  superAdmin: {
    email: string;
    password: string;
    phone: string;
  };
}

export function mapAuthConfig(env: Environment): AuthConfig {
  return {
    jwt: {
      accessSecret: env.JWT_ACCESS_SECRET,
      accessTtlSeconds: env.JWT_ACCESS_TTL_SECONDS,
      refreshSecret: env.JWT_REFRESH_SECRET,
      refreshTtlSeconds: env.JWT_REFRESH_TTL_SECONDS,
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
    },
    otp: {
      ttlSeconds: env.OTP_TTL_SECONDS,
      maxAttempts: env.OTP_MAX_ATTEMPTS,
      codeLength: env.OTP_CODE_LENGTH,
    },
    argon2: {
      memoryCost: env.ARGON2_MEMORY_COST,
      timeCost: env.ARGON2_TIME_COST,
      parallelism: env.ARGON2_PARALLELISM,
    },
    password: {
      minLength: env.PASSWORD_MIN_LENGTH,
      maxLength: env.PASSWORD_MAX_LENGTH,
    },
    tokenPepper: env.DATA_ENCRYPTION_KEY,
    superAdmin: {
      email: env.SUPER_ADMIN_EMAIL,
      password: env.SUPER_ADMIN_PASSWORD,
      phone: env.SUPER_ADMIN_PHONE,
    },
  };
}
