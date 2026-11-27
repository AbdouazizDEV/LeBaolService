import { registerAs } from '@nestjs/config';
import { mapAppConfig, APP_CONFIG_NAMESPACE } from './app.config.js';
import { mapAuthConfig, AUTH_CONFIG_NAMESPACE } from './auth.config.js';
import { mapBusinessConfig, BUSINESS_CONFIG_NAMESPACE } from './business.config.js';
import { mapDatabaseConfig, DATABASE_CONFIG_NAMESPACE } from './database.config.js';
import { getEnvironment } from './env.schema.js';
import { mapHttpConfig, HTTP_CONFIG_NAMESPACE } from './http.config.js';
import {
  mapMailConfig,
  mapPushConfig,
  mapSmsConfig,
  MAIL_CONFIG_NAMESPACE,
  PUSH_CONFIG_NAMESPACE,
  SMS_CONFIG_NAMESPACE,
} from './notifications.config.js';
import { mapPaymentsConfig, PAYMENTS_CONFIG_NAMESPACE } from './payments.config.js';
import {
  mapCacheConfig,
  mapDocumentsConfig,
  mapGeolocationConfig,
  CACHE_CONFIG_NAMESPACE,
  DOCUMENTS_CONFIG_NAMESPACE,
  GEOLOCATION_CONFIG_NAMESPACE,
} from './platform.config.js';
import { mapSecurityConfig, SECURITY_CONFIG_NAMESPACE } from './security.config.js';
import { mapStorageConfig, STORAGE_CONFIG_NAMESPACE } from './storage.config.js';
import { mapSwaggerConfig, SWAGGER_CONFIG_NAMESPACE } from './swagger.config.js';

export const configurationLoaders = [
  registerAs(APP_CONFIG_NAMESPACE, () => mapAppConfig(getEnvironment())),
  registerAs(HTTP_CONFIG_NAMESPACE, () => mapHttpConfig(getEnvironment())),
  registerAs(DATABASE_CONFIG_NAMESPACE, () => mapDatabaseConfig(getEnvironment())),
  registerAs(AUTH_CONFIG_NAMESPACE, () => mapAuthConfig(getEnvironment())),
  registerAs(SECURITY_CONFIG_NAMESPACE, () => mapSecurityConfig(getEnvironment())),
  registerAs(SWAGGER_CONFIG_NAMESPACE, () => mapSwaggerConfig(getEnvironment())),
  registerAs(STORAGE_CONFIG_NAMESPACE, () => mapStorageConfig(getEnvironment())),
  registerAs(SMS_CONFIG_NAMESPACE, () => mapSmsConfig(getEnvironment())),
  registerAs(MAIL_CONFIG_NAMESPACE, () => mapMailConfig(getEnvironment())),
  registerAs(PUSH_CONFIG_NAMESPACE, () => mapPushConfig(getEnvironment())),
  registerAs(PAYMENTS_CONFIG_NAMESPACE, () => mapPaymentsConfig(getEnvironment())),
  registerAs(CACHE_CONFIG_NAMESPACE, () => mapCacheConfig(getEnvironment())),
  registerAs(GEOLOCATION_CONFIG_NAMESPACE, () => mapGeolocationConfig(getEnvironment())),
  registerAs(DOCUMENTS_CONFIG_NAMESPACE, () => mapDocumentsConfig(getEnvironment())),
  registerAs(BUSINESS_CONFIG_NAMESPACE, () => mapBusinessConfig(getEnvironment())),
];
