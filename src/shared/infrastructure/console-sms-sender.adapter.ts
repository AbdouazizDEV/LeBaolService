import { Logger } from '@nestjs/common';
import type { SmsMessage, SmsSender } from '../domain/sms-sender.port.js';

export class ConsoleSmsSender implements SmsSender {
  readonly sent: SmsMessage[] = [];
  private readonly logger = new Logger(ConsoleSmsSender.name);

  send(message: SmsMessage): Promise<void> {
    this.sent.push(message);
    this.logger.log(`SMS ${message.to}: ${message.body}`);
    return Promise.resolve();
  }
}
