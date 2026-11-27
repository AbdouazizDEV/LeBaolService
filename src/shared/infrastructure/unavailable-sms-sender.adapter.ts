import { Logger } from '@nestjs/common';
import { ErrorCode } from '../../common/constants/error-codes.js';
import { AppException } from '../domain/app.exception.js';
import type { SmsSender } from '../domain/sms-sender.port.js';

export class UnavailableSmsSender implements SmsSender {
  private readonly logger = new Logger(UnavailableSmsSender.name);

  constructor(private readonly provider: string) {}

  send(): Promise<void> {
    this.logger.error(`Fournisseur SMS non branché: ${this.provider}`);
    return Promise.reject(
      new AppException({
        code: ErrorCode.SMS_UNAVAILABLE,
        status: 500,
        messageKey: 'auth.sms.unavailable',
      }),
    );
  }
}
