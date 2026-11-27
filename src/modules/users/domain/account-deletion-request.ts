import type { AccountDeletionStatus } from '../../../common/constants/account-deletion-status.js';

export interface AccountDeletionRequest {
  id: string;
  userId: string;
  status: AccountDeletionStatus;
  reason: string | null;
  requestedAt: Date;
  scheduledFor: Date;
  processedAt: Date | null;
  cancelledAt: Date | null;
}

export const ACCOUNT_DELETION_REQUEST_REPOSITORY = Symbol('ACCOUNT_DELETION_REQUEST_REPOSITORY');

export interface AccountDeletionRequestRepository {
  findOpenByUserId(userId: string): Promise<AccountDeletionRequest | null>;
  insert(request: AccountDeletionRequest): Promise<void>;
}
