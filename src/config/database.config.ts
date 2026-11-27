import type { Environment } from './env.schema.js';

export const DATABASE_CONFIG_NAMESPACE = 'database';

export interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  name: string;
  ssl: boolean;
  readonly synchronize: false;
}

export function mapDatabaseConfig(env: Environment): DatabaseConfig {
  return {
    host: env.DATABASE_HOST,
    port: env.DATABASE_PORT,
    user: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
    name: env.DATABASE_NAME,
    ssl: env.DATABASE_SSL,
    synchronize: false,
  };
}
