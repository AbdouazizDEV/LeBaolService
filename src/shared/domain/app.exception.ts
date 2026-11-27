import type { ErrorCode } from '../../common/constants/error-codes.js';
import type { MessageKey } from '../i18n/message-catalog.js';

export class AppException extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly messageKey: MessageKey;
  readonly details: unknown;
  readonly params: Record<string, string | number>;

  constructor(options: {
    code: ErrorCode;
    status: number;
    messageKey: MessageKey;
    details?: unknown;
    params?: Record<string, string | number>;
  }) {
    super(options.messageKey);
    this.name = 'AppException';
    this.code = options.code;
    this.status = options.status;
    this.messageKey = options.messageKey;
    this.details = options.details ?? null;
    this.params = options.params ?? {};
  }
}
