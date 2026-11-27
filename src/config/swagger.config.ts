import type { Environment } from './env.schema.js';

export const SWAGGER_CONFIG_NAMESPACE = 'swagger';

export interface SwaggerConfig {
  enabled: boolean;
  path: string;
  description: string;
  serverUrl?: string;
  user?: string;
  password?: string;
}

export function mapSwaggerConfig(env: Environment): SwaggerConfig {
  return {
    enabled: env.SWAGGER_ENABLED,
    path: env.SWAGGER_PATH,
    description: env.SWAGGER_DESCRIPTION,
    ...(env.SWAGGER_SERVER_URL ? { serverUrl: env.SWAGGER_SERVER_URL } : {}),
    ...(env.SWAGGER_USER ? { user: env.SWAGGER_USER } : {}),
    ...(env.SWAGGER_PASSWORD ? { password: env.SWAGGER_PASSWORD } : {}),
  };
}
