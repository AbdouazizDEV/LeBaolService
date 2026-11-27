import { loadEnvFile } from '../../test/load-env-file.js';
import { mapAppConfig, resolveGlobalPrefix } from './app.config.js';
import { mapAuthConfig } from './auth.config.js';
import { mapBusinessConfig } from './business.config.js';
import { configurationLoaders } from './configuration.js';
import { mapDatabaseConfig } from './database.config.js';
import { ENV_FILE_DEFAULT, ENV_FILE_TEST, resolveEnvFilePath } from './env-files.js';
import { resetEnvironmentCache, validateEnvironment } from './env.schema.js';
import { mapHttpConfig } from './http.config.js';
import { mapMailConfig, mapPushConfig, mapSmsConfig } from './notifications.config.js';
import { mapPaymentsConfig } from './payments.config.js';
import { mapCacheConfig, mapDocumentsConfig, mapGeolocationConfig } from './platform.config.js';
import { mapSecurityConfig } from './security.config.js';
import { mapStorageConfig } from './storage.config.js';
import { mapSwaggerConfig } from './swagger.config.js';

describe('configuration mappers', () => {
  afterEach(() => {
    resetEnvironmentCache();
  });

  it('selects the env file from NODE_ENV', () => {
    expect(resolveEnvFilePath('test')).toBe(ENV_FILE_TEST);
    expect(resolveEnvFilePath('development')).toBe(ENV_FILE_DEFAULT);
    expect(resolveEnvFilePath(undefined)).toBe(ENV_FILE_DEFAULT);
  });

  it('maps the validated environment without enabling schema synchronization', () => {
    const env = validateEnvironment(loadEnvFile('.env.test'));

    expect(mapDatabaseConfig(env).synchronize).toBe(false);
    expect(mapDatabaseConfig(env).host).toBe(env.DATABASE_HOST);
    expect(mapAppConfig(env).publicUrl).toBeUndefined();
    expect(resolveGlobalPrefix(mapAppConfig(env))).toBe(`${env.API_PREFIX}/${env.API_VERSION}`);
    expect(mapHttpConfig(env).headersTimeoutMs).toBeGreaterThan(
      mapHttpConfig(env).keepAliveTimeoutMs,
    );
    expect(mapAuthConfig(env).otp.codeLength).toBe(env.OTP_CODE_LENGTH);
    expect(mapSecurityConfig(env).corsOrigins).toEqual(env.CORS_ORIGINS);
    expect(mapSwaggerConfig(env).enabled).toBe(true);
    expect(mapSwaggerConfig(env).user).toBeUndefined();
    expect(mapStorageConfig(env).provider).toBe(env.STORAGE_PROVIDER);
    expect(mapSmsConfig(env).provider).toBe(env.SMS_PROVIDER);
    expect(mapMailConfig(env).host).toBeUndefined();
    expect(mapPushConfig(env).provider).toBe(env.PUSH_PROVIDER);
    expect(mapPaymentsConfig(env).providers).toEqual(env.PAYMENT_PROVIDERS);
    expect(mapCacheConfig(env).provider).toBe(env.CACHE_PROVIDER);
    expect(mapGeolocationConfig(env).provider).toBe(env.GEOLOCATION_PROVIDER);
    expect(mapDocumentsConfig(env).provider).toBe(env.DOCUMENT_PROVIDER);
    expect(mapBusinessConfig(env).subscriptions.employerStandardMonthlyAmount).toBeUndefined();
    expect(mapBusinessConfig(env).media.allowedImageMimeTypes).toEqual(
      env.MEDIA_ALLOWED_IMAGE_MIME,
    );

    for (const loadConfig of configurationLoaders) {
      expect(loadConfig()).toEqual(expect.any(Object));
    }
  });

  it('keeps optional public and mail values when they are set', () => {
    const env = validateEnvironment({
      ...loadEnvFile('.env.test'),
      API_PUBLIC_URL: 'https://api.baol.local',
      SWAGGER_SERVER_URL: 'https://api.baol.local',
      SWAGGER_USER: 'docs',
      SWAGGER_PASSWORD: 'docs-password-value',
      MAIL_PROVIDER: 'smtp',
      MAIL_HOST: 'localhost',
      MAIL_PORT: '1025',
      MAIL_FROM: 'noreply@baol.local',
      SUBSCRIPTION_EMPLOYER_STANDARD_MONTHLY_AMOUNT: '5000',
    });

    expect(mapAppConfig(env).publicUrl).toBe('https://api.baol.local');
    expect(mapSwaggerConfig(env).serverUrl).toBe('https://api.baol.local');
    expect(mapSwaggerConfig(env).user).toBe('docs');
    expect(mapMailConfig(env).port).toBe(1025);
    expect(mapBusinessConfig(env).subscriptions.employerStandardMonthlyAmount).toBe(5000);
  });
});
