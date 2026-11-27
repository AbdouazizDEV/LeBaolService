import { z } from 'zod';
import { OTP_CODE_MAX_LENGTH, OTP_CODE_MIN_LENGTH } from '../common/constants/validation.js';
import {
  CACHE_PROVIDERS,
  DOCUMENT_PROVIDERS,
  GEOLOCATION_PROVIDERS,
  LOG_LEVELS,
  MAIL_PROVIDERS,
  NODE_ENVIRONMENTS,
  PAYMENT_PROVIDERS,
  PLACEMENT_FEE_MODES,
  PUSH_PROVIDERS,
  SMS_PROVIDERS,
  STORAGE_PROVIDERS,
} from './provider-keys.js';

const SECRET_MIN_LENGTH = 16;
const ENCRYPTION_KEY_MIN_LENGTH = 32;
const INSECURE_SECRET_MARKERS = ['change-me', 'replace-me', 'changeme'] as const;

const requiredText = z.string().trim().min(1);
const secret = z.string().trim().min(SECRET_MIN_LENGTH);
const encryptionKey = z.string().trim().min(ENCRYPTION_KEY_MIN_LENGTH);
const optionalText = z.string().trim();
const positiveInt = z.coerce.number().int().positive();
const nonNegativeInt = z.coerce.number().int().nonnegative();
const booleanString = z.enum(['true', 'false']).transform((value) => value === 'true');

const currencyCode = z
  .string()
  .trim()
  .length(3)
  .refine(
    (value) =>
      value === value.toUpperCase() &&
      [...value].every((character) => character >= 'A' && character <= 'Z'),
    { message: 'Code devise ISO 4217 attendu' },
  );

const csv = z
  .string()
  .trim()
  .min(1)
  .transform((value) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0),
  );

function csvEnum<const T extends readonly [string, ...string[]]>(values: T) {
  return csv.pipe(z.array(z.enum(values)).min(1));
}

const optionalUrl = z
  .string()
  .trim()
  .superRefine((value, ctx) => {
    if (value.length === 0 || URL.canParse(value)) {
      return;
    }

    ctx.addIssue({ code: 'custom', message: 'URL invalide' });
  })
  .transform((value) => (value.length === 0 ? undefined : value));

const optionalPositiveInt = z.preprocess((value: unknown) => {
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    return undefined;
  }

  return value;
}, z.coerce.number().int().positive().optional());

const optionalNonNegativeInt = z.preprocess((value: unknown) => {
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    return undefined;
  }

  return value;
}, z.coerce.number().int().nonnegative().optional());

const paymentCredentialFields = {
  wave: {
    apiKey: 'WAVE_API_KEY',
    webhookSecret: 'WAVE_WEBHOOK_SECRET',
    apiUrl: 'WAVE_API_URL',
  },
  'orange-money': {
    apiKey: 'ORANGE_MONEY_API_KEY',
    webhookSecret: 'ORANGE_MONEY_WEBHOOK_SECRET',
    apiUrl: 'ORANGE_MONEY_API_URL',
  },
  'free-money': {
    apiKey: 'FREE_MONEY_API_KEY',
    webhookSecret: 'FREE_MONEY_WEBHOOK_SECRET',
    apiUrl: 'FREE_MONEY_API_URL',
  },
  card: {
    apiKey: 'CARD_API_KEY',
    webhookSecret: 'CARD_WEBHOOK_SECRET',
    apiUrl: 'CARD_API_URL',
  },
} as const;

export const environmentSchema = z
  .object({
    NODE_ENV: z.enum(NODE_ENVIRONMENTS),
    APP_NAME: requiredText,
    APP_HOST: requiredText,
    APP_PORT: positiveInt,
    API_PREFIX: requiredText,
    API_VERSION: requiredText,
    API_PUBLIC_URL: optionalUrl,
    DEFAULT_LOCALE: requiredText,
    SUPPORTED_LOCALES: csv.pipe(z.array(requiredText).min(1)),
    DEFAULT_CURRENCY: currencyCode,
    LOG_LEVEL: z.enum(LOG_LEVELS),
    HTTP_KEEP_ALIVE_TIMEOUT_MS: positiveInt,
    HTTP_HEADERS_TIMEOUT_MS: positiveInt,
    TRUST_PROXY: nonNegativeInt,
    HELMET_CONTENT_SECURITY_POLICY: booleanString,
    DATABASE_HOST: requiredText,
    DATABASE_PORT: positiveInt,
    DATABASE_USER: requiredText,
    DATABASE_PASSWORD: requiredText.min(8),
    DATABASE_NAME: requiredText,
    DATABASE_SSL: booleanString,
    DATABASE_SYNCHRONIZE: z.literal('false'),
    JWT_ACCESS_SECRET: secret,
    JWT_ACCESS_TTL_SECONDS: positiveInt,
    JWT_REFRESH_SECRET: secret,
    JWT_REFRESH_TTL_SECONDS: positiveInt,
    JWT_ISSUER: requiredText,
    JWT_AUDIENCE: requiredText,
    OTP_TTL_SECONDS: positiveInt,
    OTP_MAX_ATTEMPTS: positiveInt,
    OTP_CODE_LENGTH: z.coerce.number().int().min(OTP_CODE_MIN_LENGTH).max(OTP_CODE_MAX_LENGTH),
    ARGON2_MEMORY_COST: positiveInt,
    ARGON2_TIME_COST: positiveInt,
    ARGON2_PARALLELISM: positiveInt,
    PASSWORD_MIN_LENGTH: z.coerce.number().int().min(8).max(72),
    PASSWORD_MAX_LENGTH: z.coerce.number().int().min(8).max(128),
    SUPER_ADMIN_EMAIL: z.email(),
    SUPER_ADMIN_PASSWORD: secret,
    SUPER_ADMIN_PHONE: z.string().trim().min(8).max(20),
    CORS_ORIGINS: csv.pipe(z.array(z.url()).min(1)),
    CORS_CREDENTIALS: booleanString,
    THROTTLE_TTL_MS: positiveInt,
    THROTTLE_LIMIT: positiveInt,
    THROTTLE_AUTH_TTL_MS: positiveInt,
    THROTTLE_AUTH_LIMIT: positiveInt,
    SWAGGER_ENABLED: booleanString,
    SWAGGER_PATH: requiredText,
    SWAGGER_DESCRIPTION: requiredText,
    SWAGGER_SERVER_URL: optionalUrl,
    SWAGGER_USER: optionalText,
    SWAGGER_PASSWORD: optionalText,
    STORAGE_PROVIDER: z.enum(STORAGE_PROVIDERS),
    CLOUDINARY_CLOUD_NAME: optionalText,
    CLOUDINARY_API_KEY: optionalText,
    CLOUDINARY_API_SECRET: optionalText,
    CLOUDINARY_FOLDER: requiredText,
    MEDIA_MAX_IMAGE_BYTES: positiveInt,
    MEDIA_MAX_VIDEO_BYTES: positiveInt,
    MEDIA_ALLOWED_IMAGE_MIME: csv.pipe(z.array(requiredText).min(1)),
    MEDIA_ALLOWED_VIDEO_MIME: csv.pipe(z.array(requiredText).min(1)),
    SMS_PROVIDER: z.enum(SMS_PROVIDERS),
    SMS_SENDER_ID: optionalText,
    SMS_API_KEY: optionalText,
    SMS_API_SECRET: optionalText,
    SMS_API_URL: optionalText,
    MAIL_PROVIDER: z.enum(MAIL_PROVIDERS),
    MAIL_HOST: optionalText,
    MAIL_PORT: optionalPositiveInt,
    MAIL_USER: optionalText,
    MAIL_PASSWORD: optionalText,
    MAIL_FROM: optionalText,
    MAIL_API_KEY: optionalText,
    PUSH_PROVIDER: z.enum(PUSH_PROVIDERS),
    FCM_PROJECT_ID: optionalText,
    FCM_CLIENT_EMAIL: optionalText,
    FCM_PRIVATE_KEY: optionalText,
    PUSH_API_KEY: optionalText,
    PUSH_APP_ID: optionalText,
    PAYMENT_PROVIDERS: csvEnum(PAYMENT_PROVIDERS),
    PAYMENT_IDEMPOTENCY_TTL_SECONDS: positiveInt,
    WAVE_API_KEY: optionalText,
    WAVE_WEBHOOK_SECRET: optionalText,
    WAVE_API_URL: optionalText,
    ORANGE_MONEY_API_KEY: optionalText,
    ORANGE_MONEY_WEBHOOK_SECRET: optionalText,
    ORANGE_MONEY_API_URL: optionalText,
    FREE_MONEY_API_KEY: optionalText,
    FREE_MONEY_WEBHOOK_SECRET: optionalText,
    FREE_MONEY_API_URL: optionalText,
    CARD_API_KEY: optionalText,
    CARD_WEBHOOK_SECRET: optionalText,
    CARD_API_URL: optionalText,
    CACHE_PROVIDER: z.enum(CACHE_PROVIDERS),
    REDIS_URL: optionalText,
    GEOLOCATION_PROVIDER: z.enum(GEOLOCATION_PROVIDERS),
    GEOLOCATION_API_KEY: optionalText,
    DOCUMENT_PROVIDER: z.enum(DOCUMENT_PROVIDERS),
    PLACEMENT_FEE_MODE: z.enum(PLACEMENT_FEE_MODES),
    PLACEMENT_FEE_FIXED_AMOUNT: nonNegativeInt,
    NON_CIRCUMVENTION_DAYS: positiveInt,
    ACCOUNT_DELETION_GRACE_DAYS: positiveInt,
    DATA_EXPORT_RETENTION_DAYS: positiveInt,
    CONSENT_POLICY_VERSION: requiredText.max(32),
    EMPLOYER_HOUSEHOLD_SIZE_MAX: positiveInt,
    EMPLOYER_NOTES_MAX_LENGTH: positiveInt,
    EMPLOYEE_BIO_MAX_LENGTH: positiveInt,
    EMPLOYEE_YEARS_EXPERIENCE_MAX: positiveInt,
    EMPLOYEE_JOB_CATEGORY_MAX_LENGTH: positiveInt,
    EMPLOYEE_SKILL_CODE_MAX_LENGTH: positiveInt,
    EMPLOYEE_ZONE_CODE_MAX_LENGTH: positiveInt,
    EMPLOYEE_SKILLS_MAX_COUNT: positiveInt,
    EMPLOYEE_ZONES_MAX_COUNT: positiveInt,
    EMPLOYEE_SCHEDULE_SLOTS_MAX: positiveInt,
    CATALOG_CODE_MAX_LENGTH: positiveInt,
    CATALOG_LABEL_MAX_LENGTH: positiveInt,
    CATALOG_DESCRIPTION_MAX_LENGTH: positiveInt,
    VERIFICATION_MIN_IDENTITY_DOCUMENTS: positiveInt,
    VERIFICATION_MIN_REFERENCES: positiveInt,
    VERIFICATION_REFERENCE_NOTES_MAX_LENGTH: positiveInt,
    VERIFICATION_RELATIONSHIP_MAX_LENGTH: positiveInt,
    VERIFICATION_YEARS_WORKED_MAX: positiveInt,
    PAGINATION_DEFAULT_LIMIT: positiveInt,
    PAGINATION_MAX_LIMIT: positiveInt,
    SUBSCRIPTION_EMPLOYER_STANDARD_MONTHLY_AMOUNT: optionalNonNegativeInt,
    SUBSCRIPTION_EMPLOYER_PREMIUM_MONTHLY_AMOUNT: optionalNonNegativeInt,
    SUBSCRIPTION_EMPLOYEE_VISIBILITY_MONTHLY_AMOUNT: optionalNonNegativeInt,
    DATA_ENCRYPTION_KEY: encryptionKey,
  })
  .superRefine((env, ctx) => {
    refineEnvironment(env, ctx);
  });

export type Environment = z.infer<typeof environmentSchema>;

type EnvironmentIssue = z.core.$RefinementCtx<Environment>;

function refineEnvironment(env: Environment, ctx: EnvironmentIssue): void {
  if (!env.SUPPORTED_LOCALES.includes(env.DEFAULT_LOCALE)) {
    addIssue(
      ctx,
      'DEFAULT_LOCALE',
      'La locale par défaut doit faire partie des locales supportées',
    );
  }

  if (env.HTTP_HEADERS_TIMEOUT_MS <= env.HTTP_KEEP_ALIVE_TIMEOUT_MS) {
    addIssue(ctx, 'HTTP_HEADERS_TIMEOUT_MS', 'Doit être supérieur à HTTP_KEEP_ALIVE_TIMEOUT_MS');
  }

  if (env.PLACEMENT_FEE_MODE === 'fixed' && env.PLACEMENT_FEE_FIXED_AMOUNT <= 0) {
    addIssue(ctx, 'PLACEMENT_FEE_FIXED_AMOUNT', 'Un forfait fixe exige un montant entier positif');
  }

  if (env.PASSWORD_MAX_LENGTH <= env.PASSWORD_MIN_LENGTH) {
    addIssue(ctx, 'PASSWORD_MAX_LENGTH', 'Doit être supérieur à PASSWORD_MIN_LENGTH');
  }

  if (env.STORAGE_PROVIDER === 'cloudinary') {
    requireText(ctx, env.CLOUDINARY_CLOUD_NAME, 'CLOUDINARY_CLOUD_NAME');
    requireText(ctx, env.CLOUDINARY_API_KEY, 'CLOUDINARY_API_KEY');
    requireText(ctx, env.CLOUDINARY_API_SECRET, 'CLOUDINARY_API_SECRET');
    requireText(ctx, env.CLOUDINARY_FOLDER, 'CLOUDINARY_FOLDER');
  }

  if (env.SMS_PROVIDER !== 'console') {
    requireText(ctx, env.SMS_SENDER_ID, 'SMS_SENDER_ID');
    requireText(ctx, env.SMS_API_KEY, 'SMS_API_KEY');
    requireText(ctx, env.SMS_API_SECRET, 'SMS_API_SECRET');
    requireUrl(ctx, env.SMS_API_URL, 'SMS_API_URL');
  }

  if (env.MAIL_PROVIDER === 'smtp') {
    requireText(ctx, env.MAIL_HOST, 'MAIL_HOST');
    if (env.MAIL_PORT === undefined) {
      addIssue(ctx, 'MAIL_PORT', 'Requis pour le fournisseur sélectionné');
    }
    requireText(ctx, env.MAIL_FROM, 'MAIL_FROM');
  }

  if (env.MAIL_PROVIDER === 'resend' || env.MAIL_PROVIDER === 'sendgrid') {
    requireText(ctx, env.MAIL_API_KEY, 'MAIL_API_KEY');
    requireText(ctx, env.MAIL_FROM, 'MAIL_FROM');
  }

  if (env.PUSH_PROVIDER === 'fcm') {
    requireText(ctx, env.FCM_PROJECT_ID, 'FCM_PROJECT_ID');
    requireText(ctx, env.FCM_CLIENT_EMAIL, 'FCM_CLIENT_EMAIL');
    requireText(ctx, env.FCM_PRIVATE_KEY, 'FCM_PRIVATE_KEY');
  }

  if (env.PUSH_PROVIDER === 'onesignal') {
    requireText(ctx, env.PUSH_API_KEY, 'PUSH_API_KEY');
    requireText(ctx, env.PUSH_APP_ID, 'PUSH_APP_ID');
  }

  if (env.CACHE_PROVIDER === 'redis') {
    requireUrl(ctx, env.REDIS_URL, 'REDIS_URL');
  }

  if (env.GEOLOCATION_PROVIDER !== 'haversine') {
    requireText(ctx, env.GEOLOCATION_API_KEY, 'GEOLOCATION_API_KEY');
  }

  const swaggerUser = env.SWAGGER_USER.length > 0;
  const swaggerPassword = env.SWAGGER_PASSWORD.length > 0;
  if (swaggerUser !== swaggerPassword) {
    addIssue(
      ctx,
      'SWAGGER_PASSWORD',
      'Utilisateur et mot de passe Swagger doivent être définis ensemble',
    );
  }

  for (const provider of env.PAYMENT_PROVIDERS) {
    const fields = paymentCredentialFields[provider];
    requireText(ctx, textField(env, fields.apiKey), fields.apiKey);
    requireText(ctx, textField(env, fields.webhookSecret), fields.webhookSecret);
    requireUrl(ctx, textField(env, fields.apiUrl), fields.apiUrl);
  }

  if (env.NODE_ENV !== 'production') {
    return;
  }

  rejectInsecure(ctx, env.DATABASE_PASSWORD, 'DATABASE_PASSWORD');
  rejectInsecure(ctx, env.JWT_ACCESS_SECRET, 'JWT_ACCESS_SECRET');
  rejectInsecure(ctx, env.JWT_REFRESH_SECRET, 'JWT_REFRESH_SECRET');
  rejectInsecure(ctx, env.SUPER_ADMIN_PASSWORD, 'SUPER_ADMIN_PASSWORD');
  rejectInsecure(ctx, env.DATA_ENCRYPTION_KEY, 'DATA_ENCRYPTION_KEY');

  if (env.SUPER_ADMIN_EMAIL.toLowerCase().endsWith('@example.com')) {
    addIssue(ctx, 'SUPER_ADMIN_EMAIL', 'Un e-mail example.com est interdit en production');
  }

  if (!env.API_PUBLIC_URL) {
    addIssue(ctx, 'API_PUBLIC_URL', 'Requis en production');
  }

  if (env.SWAGGER_ENABLED) {
    requireText(ctx, env.SWAGGER_USER, 'SWAGGER_USER');
    requireText(ctx, env.SWAGGER_PASSWORD, 'SWAGGER_PASSWORD');
    rejectInsecure(ctx, env.SWAGGER_PASSWORD, 'SWAGGER_PASSWORD');
  }

  if (env.STORAGE_PROVIDER === 'cloudinary') {
    rejectInsecure(ctx, env.CLOUDINARY_CLOUD_NAME, 'CLOUDINARY_CLOUD_NAME');
    rejectInsecure(ctx, env.CLOUDINARY_API_KEY, 'CLOUDINARY_API_KEY');
    rejectInsecure(ctx, env.CLOUDINARY_API_SECRET, 'CLOUDINARY_API_SECRET');
  }

  for (const provider of env.PAYMENT_PROVIDERS) {
    const fields = paymentCredentialFields[provider];
    rejectInsecure(ctx, textField(env, fields.apiKey), fields.apiKey);
    rejectInsecure(ctx, textField(env, fields.webhookSecret), fields.webhookSecret);
  }
}

function textField(env: Environment, key: keyof Environment): string {
  const value = env[key];
  return typeof value === 'string' ? value : '';
}

function addIssue(ctx: EnvironmentIssue, path: string, message: string): void {
  ctx.addIssue({ code: 'custom', path: [path], message });
}

function requireText(ctx: EnvironmentIssue, value: string, path: string): void {
  if (value.trim().length === 0) {
    addIssue(ctx, path, 'Requis pour le fournisseur sélectionné');
  }
}

function requireUrl(ctx: EnvironmentIssue, value: string, path: string): void {
  if (value.trim().length === 0 || !URL.canParse(value)) {
    addIssue(ctx, path, 'URL requise pour le fournisseur sélectionné');
  }
}

function rejectInsecure(ctx: EnvironmentIssue, value: string, path: string): void {
  const normalized = value.toLowerCase();
  const insecure = INSECURE_SECRET_MARKERS.some((marker) => normalized.includes(marker));
  if (insecure) {
    addIssue(ctx, path, 'Valeur de substitution interdite en production');
  }
}

export class EnvironmentValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EnvironmentValidationError';
  }
}

let currentEnvironment: Environment | undefined;

export function parseEnvironment(raw: Record<string, unknown>): Environment {
  const result = environmentSchema.safeParse(raw);
  if (!result.success) {
    throw new EnvironmentValidationError(
      `Configuration d'environnement invalide:\n${formatIssues(result.error)}`,
    );
  }

  return result.data;
}

export function validateEnvironment(raw: Record<string, unknown>): Environment {
  const env = parseEnvironment(raw);
  currentEnvironment = env;
  return env;
}

export function getEnvironment(): Environment {
  if (!currentEnvironment) {
    throw new EnvironmentValidationError("L'environnement n'a pas été validé");
  }

  return currentEnvironment;
}

export function resetEnvironmentCache(): void {
  currentEnvironment = undefined;
}

function formatIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.map(String).join('.') : 'env';
      return `${path}: ${issue.message}`;
    })
    .join('\n');
}
