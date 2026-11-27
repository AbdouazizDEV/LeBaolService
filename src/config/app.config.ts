import type { LogLevel, NodeEnvironment } from './provider-keys.js';
import type { Environment } from './env.schema.js';

export const APP_CONFIG_NAMESPACE = 'app';

export interface AppConfig {
  nodeEnv: NodeEnvironment;
  name: string;
  host: string;
  port: number;
  apiPrefix: string;
  apiVersion: string;
  publicUrl?: string;
  defaultLocale: string;
  supportedLocales: string[];
  defaultCurrency: string;
  logLevel: LogLevel;
}

export function mapAppConfig(env: Environment): AppConfig {
  return {
    nodeEnv: env.NODE_ENV,
    name: env.APP_NAME,
    host: env.APP_HOST,
    port: env.APP_PORT,
    apiPrefix: env.API_PREFIX,
    apiVersion: env.API_VERSION,
    ...(env.API_PUBLIC_URL ? { publicUrl: env.API_PUBLIC_URL } : {}),
    defaultLocale: env.DEFAULT_LOCALE,
    supportedLocales: env.SUPPORTED_LOCALES,
    defaultCurrency: env.DEFAULT_CURRENCY,
    logLevel: env.LOG_LEVEL,
  };
}

export function resolveGlobalPrefix(config: Pick<AppConfig, 'apiPrefix' | 'apiVersion'>): string {
  return `${config.apiPrefix}/${config.apiVersion}`;
}
