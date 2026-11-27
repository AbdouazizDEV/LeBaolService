import type { Environment } from './env.schema.js';
import type { CacheProvider, DocumentProvider, GeolocationProvider } from './provider-keys.js';

export const CACHE_CONFIG_NAMESPACE = 'cache';
export const GEOLOCATION_CONFIG_NAMESPACE = 'geolocation';
export const DOCUMENTS_CONFIG_NAMESPACE = 'documents';

export interface CacheConfig {
  provider: CacheProvider;
  redisUrl: string;
}

export interface GeolocationConfig {
  provider: GeolocationProvider;
  apiKey: string;
}

export interface DocumentsConfig {
  provider: DocumentProvider;
}

export function mapCacheConfig(env: Environment): CacheConfig {
  return {
    provider: env.CACHE_PROVIDER,
    redisUrl: env.REDIS_URL,
  };
}

export function mapGeolocationConfig(env: Environment): GeolocationConfig {
  return {
    provider: env.GEOLOCATION_PROVIDER,
    apiKey: env.GEOLOCATION_API_KEY,
  };
}

export function mapDocumentsConfig(env: Environment): DocumentsConfig {
  return {
    provider: env.DOCUMENT_PROVIDER,
  };
}
