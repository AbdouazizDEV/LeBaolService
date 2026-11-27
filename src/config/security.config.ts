import type { Environment } from './env.schema.js';

export const SECURITY_CONFIG_NAMESPACE = 'security';

export interface SecurityConfig {
  corsOrigins: string[];
  corsCredentials: boolean;
  throttleTtlMs: number;
  throttleLimit: number;
  throttleAuthTtlMs: number;
  throttleAuthLimit: number;
}

export function mapSecurityConfig(env: Environment): SecurityConfig {
  return {
    corsOrigins: env.CORS_ORIGINS,
    corsCredentials: env.CORS_CREDENTIALS,
    throttleTtlMs: env.THROTTLE_TTL_MS,
    throttleLimit: env.THROTTLE_LIMIT,
    throttleAuthTtlMs: env.THROTTLE_AUTH_TTL_MS,
    throttleAuthLimit: env.THROTTLE_AUTH_LIMIT,
  };
}
