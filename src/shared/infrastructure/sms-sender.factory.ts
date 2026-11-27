import type { SmsProvider } from '../../config/provider-keys.js';
import type { SmsSender } from '../domain/sms-sender.port.js';
import { ConsoleSmsSender } from './console-sms-sender.adapter.js';
import { UnavailableSmsSender } from './unavailable-sms-sender.adapter.js';

export function createSmsSender(provider: SmsProvider): SmsSender {
  if (provider === 'console') {
    return new ConsoleSmsSender();
  }

  return new UnavailableSmsSender(provider);
}
