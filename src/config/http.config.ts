import type { Environment } from './env.schema.js';

export const HTTP_CONFIG_NAMESPACE = 'http';

export interface HttpConfig {
  keepAliveTimeoutMs: number;
  headersTimeoutMs: number;
  trustProxy: number;
  helmetContentSecurityPolicy: boolean;
}

export function mapHttpConfig(env: Environment): HttpConfig {
  return {
    keepAliveTimeoutMs: env.HTTP_KEEP_ALIVE_TIMEOUT_MS,
    headersTimeoutMs: env.HTTP_HEADERS_TIMEOUT_MS,
    trustProxy: env.TRUST_PROXY,
    helmetContentSecurityPolicy: env.HELMET_CONTENT_SECURITY_POLICY,
  };
}
