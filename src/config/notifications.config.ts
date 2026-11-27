import type { Environment } from './env.schema.js';
import type { MailProvider, PushProvider, SmsProvider } from './provider-keys.js';

export const SMS_CONFIG_NAMESPACE = 'sms';
export const MAIL_CONFIG_NAMESPACE = 'mail';
export const PUSH_CONFIG_NAMESPACE = 'push';

export interface SmsConfig {
  provider: SmsProvider;
  senderId: string;
  apiKey: string;
  apiSecret: string;
  apiUrl: string;
}

export interface MailConfig {
  provider: MailProvider;
  host?: string;
  port?: number;
  user: string;
  password: string;
  from?: string;
}

export interface PushConfig {
  provider: PushProvider;
  fcmProjectId: string;
  fcmClientEmail: string;
  fcmPrivateKey: string;
}

export function mapSmsConfig(env: Environment): SmsConfig {
  return {
    provider: env.SMS_PROVIDER,
    senderId: env.SMS_SENDER_ID,
    apiKey: env.SMS_API_KEY,
    apiSecret: env.SMS_API_SECRET,
    apiUrl: env.SMS_API_URL,
  };
}

export function mapMailConfig(env: Environment): MailConfig {
  return {
    provider: env.MAIL_PROVIDER,
    ...(env.MAIL_HOST ? { host: env.MAIL_HOST } : {}),
    ...(env.MAIL_PORT !== undefined ? { port: env.MAIL_PORT } : {}),
    user: env.MAIL_USER,
    password: env.MAIL_PASSWORD,
    ...(env.MAIL_FROM ? { from: env.MAIL_FROM } : {}),
  };
}

export function mapPushConfig(env: Environment): PushConfig {
  return {
    provider: env.PUSH_PROVIDER,
    fcmProjectId: env.FCM_PROJECT_ID,
    fcmClientEmail: env.FCM_CLIENT_EMAIL,
    fcmPrivateKey: env.FCM_PRIVATE_KEY,
  };
}
