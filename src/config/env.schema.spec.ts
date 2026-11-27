import { loadEnvFile } from '../../test/load-env-file.js';
import {
  EnvironmentValidationError,
  getEnvironment,
  parseEnvironment,
  resetEnvironmentCache,
  validateEnvironment,
} from './env.schema.js';

const strongSecret = 'prod-secret-value-ok';

function withOverrides(overrides: Record<string, string | undefined>): Record<string, string> {
  const raw = loadEnvFile('.env.example');

  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) {
      delete raw[key];
      continue;
    }

    raw[key] = value;
  }

  return raw;
}

function productionReady(): Record<string, string> {
  return withOverrides({
    NODE_ENV: 'production',
    API_PUBLIC_URL: 'https://api.baol.local',
    DATABASE_PASSWORD: strongSecret,
    JWT_ACCESS_SECRET: `${strongSecret}-access`,
    JWT_REFRESH_SECRET: `${strongSecret}-refresh`,
    SUPER_ADMIN_PASSWORD: `${strongSecret}-admin`,
    SUPER_ADMIN_EMAIL: 'tech@baol.local',
    DATA_ENCRYPTION_KEY: `${strongSecret}-encryption-key-value`,
    CLOUDINARY_CLOUD_NAME: 'baol-prod',
    CLOUDINARY_API_KEY: `${strongSecret}-cloud-key`,
    CLOUDINARY_API_SECRET: `${strongSecret}-cloud-secret`,
    WAVE_API_KEY: `${strongSecret}-wave-key`,
    WAVE_WEBHOOK_SECRET: `${strongSecret}-wave-hook`,
    ORANGE_MONEY_API_KEY: `${strongSecret}-orange-key`,
    ORANGE_MONEY_WEBHOOK_SECRET: `${strongSecret}-orange-hook`,
    FREE_MONEY_API_KEY: `${strongSecret}-free-key`,
    FREE_MONEY_WEBHOOK_SECRET: `${strongSecret}-free-hook`,
    SWAGGER_USER: 'docs',
    SWAGGER_PASSWORD: `${strongSecret}-docs`,
  });
}

describe('environment schema', () => {
  afterEach(() => {
    resetEnvironmentCache();
  });

  it('accepts the documented example and the test file', () => {
    const example = parseEnvironment(loadEnvFile('.env.example'));
    const testEnv = parseEnvironment(loadEnvFile('.env.test'));

    expect(example.NODE_ENV).toBe('development');
    expect(example.DATABASE_SSL).toBe(false);
    expect(example.SUPPORTED_LOCALES).toEqual(['fr', 'en', 'wo']);
    expect(example.PAYMENT_PROVIDERS).toEqual(['wave', 'orange-money', 'free-money']);
    expect(example.SUBSCRIPTION_EMPLOYER_STANDARD_MONTHLY_AMOUNT).toBeUndefined();
    expect(example.API_PUBLIC_URL).toBeUndefined();
    expect(testEnv.NODE_ENV).toBe('test');
  });

  it('rejects a missing required value and a forbidden synchronize flag', () => {
    expect(() => parseEnvironment(withOverrides({ APP_PORT: undefined }))).toThrow(
      EnvironmentValidationError,
    );
    expect(() => parseEnvironment(withOverrides({ DATABASE_SYNCHRONIZE: 'true' }))).toThrow(
      /DATABASE_SYNCHRONIZE/,
    );
  });

  it('rejects an inconsistent locale, timeout, fee and provider setup', () => {
    expect(() => parseEnvironment(withOverrides({ DEFAULT_LOCALE: 'xx' }))).toThrow(
      /DEFAULT_LOCALE/,
    );
    expect(() =>
      parseEnvironment(
        withOverrides({
          HTTP_HEADERS_TIMEOUT_MS: '1000',
          HTTP_KEEP_ALIVE_TIMEOUT_MS: '1000',
        }),
      ),
    ).toThrow(/HTTP_HEADERS_TIMEOUT_MS/);
    expect(() =>
      parseEnvironment(
        withOverrides({ PLACEMENT_FEE_MODE: 'fixed', PLACEMENT_FEE_FIXED_AMOUNT: '0' }),
      ),
    ).toThrow(/PLACEMENT_FEE_FIXED_AMOUNT/);
    expect(() => parseEnvironment(withOverrides({ CLOUDINARY_CLOUD_NAME: '' }))).toThrow(
      /CLOUDINARY_CLOUD_NAME/,
    );
    expect(() =>
      parseEnvironment(withOverrides({ CACHE_PROVIDER: 'redis', REDIS_URL: '' })),
    ).toThrow(/REDIS_URL/);
    expect(() => parseEnvironment(withOverrides({ MAIL_PROVIDER: 'smtp' }))).toThrow(/MAIL_HOST/);
    expect(() => parseEnvironment(withOverrides({ MAIL_PROVIDER: 'resend' }))).toThrow(
      /MAIL_API_KEY/,
    );
    expect(() => parseEnvironment(withOverrides({ SMS_PROVIDER: 'orange' }))).toThrow(
      /SMS_API_KEY/,
    );
    expect(() => parseEnvironment(withOverrides({ PUSH_PROVIDER: 'fcm' }))).toThrow(
      /FCM_PROJECT_ID/,
    );
    expect(() => parseEnvironment(withOverrides({ PUSH_PROVIDER: 'onesignal' }))).toThrow(
      /PUSH_API_KEY/,
    );
    expect(() => parseEnvironment(withOverrides({ GEOLOCATION_PROVIDER: 'mapbox' }))).toThrow(
      /GEOLOCATION_API_KEY/,
    );
    expect(() => parseEnvironment(withOverrides({ WAVE_API_URL: '' }))).toThrow(/WAVE_API_URL/);
    expect(() => parseEnvironment(withOverrides({ SWAGGER_USER: 'docs' }))).toThrow(
      /SWAGGER_PASSWORD/,
    );
    expect(() => parseEnvironment(withOverrides({ API_PUBLIC_URL: 'not a url' }))).toThrow(
      /API_PUBLIC_URL/,
    );
    expect(() =>
      parseEnvironment(withOverrides({ PASSWORD_MIN_LENGTH: '12', PASSWORD_MAX_LENGTH: '12' })),
    ).toThrow(/PASSWORD_MAX_LENGTH/);
  });

  it('accepts a fixed placement fee and a configured redis cache', () => {
    const fixed = parseEnvironment(
      withOverrides({ PLACEMENT_FEE_MODE: 'fixed', PLACEMENT_FEE_FIXED_AMOUNT: '15000' }),
    );
    const redis = parseEnvironment(
      withOverrides({ CACHE_PROVIDER: 'redis', REDIS_URL: 'redis://localhost:6379' }),
    );

    expect(fixed.PLACEMENT_FEE_FIXED_AMOUNT).toBe(15000);
    expect(redis.CACHE_PROVIDER).toBe('redis');
  });

  it('rejects placeholder secrets in production and accepts a complete production file', () => {
    expect(() => parseEnvironment(withOverrides({ NODE_ENV: 'production' }))).toThrow(
      /DATABASE_PASSWORD/,
    );

    const env = parseEnvironment(productionReady());
    expect(env.NODE_ENV).toBe('production');
    expect(env.API_PUBLIC_URL).toBe('https://api.baol.local');
  });

  it('requires the public URL, a real admin email and swagger credentials in production', () => {
    const withoutUrl = productionReady();
    withoutUrl.API_PUBLIC_URL = '';
    expect(() => parseEnvironment(withoutUrl)).toThrow(/API_PUBLIC_URL/);

    const exampleEmail = productionReady();
    exampleEmail.SUPER_ADMIN_EMAIL = 'admin@example.com';
    expect(() => parseEnvironment(exampleEmail)).toThrow(/SUPER_ADMIN_EMAIL/);

    const openSwagger = productionReady();
    openSwagger.SWAGGER_USER = '';
    openSwagger.SWAGGER_PASSWORD = '';
    expect(() => parseEnvironment(openSwagger)).toThrow(/SWAGGER_USER/);
  });

  it('caches the validated environment and fails before validation', () => {
    expect(() => getEnvironment()).toThrow(EnvironmentValidationError);

    validateEnvironment(loadEnvFile('.env.test'));
    expect(getEnvironment().NODE_ENV).toBe('test');
  });
});
