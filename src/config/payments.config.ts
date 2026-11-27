import type { Environment } from './env.schema.js';
import type { PaymentProvider } from './provider-keys.js';

export const PAYMENTS_CONFIG_NAMESPACE = 'payments';

export interface PaymentProviderCredentials {
  apiKey: string;
  webhookSecret: string;
  apiUrl: string;
}

export interface PaymentsConfig {
  providers: PaymentProvider[];
  idempotencyTtlSeconds: number;
  credentials: Record<PaymentProvider, PaymentProviderCredentials>;
}

export function mapPaymentsConfig(env: Environment): PaymentsConfig {
  return {
    providers: env.PAYMENT_PROVIDERS,
    idempotencyTtlSeconds: env.PAYMENT_IDEMPOTENCY_TTL_SECONDS,
    credentials: {
      wave: {
        apiKey: env.WAVE_API_KEY,
        webhookSecret: env.WAVE_WEBHOOK_SECRET,
        apiUrl: env.WAVE_API_URL,
      },
      'orange-money': {
        apiKey: env.ORANGE_MONEY_API_KEY,
        webhookSecret: env.ORANGE_MONEY_WEBHOOK_SECRET,
        apiUrl: env.ORANGE_MONEY_API_URL,
      },
      'free-money': {
        apiKey: env.FREE_MONEY_API_KEY,
        webhookSecret: env.FREE_MONEY_WEBHOOK_SECRET,
        apiUrl: env.FREE_MONEY_API_URL,
      },
      card: {
        apiKey: env.CARD_API_KEY,
        webhookSecret: env.CARD_WEBHOOK_SECRET,
        apiUrl: env.CARD_API_URL,
      },
    },
  };
}
