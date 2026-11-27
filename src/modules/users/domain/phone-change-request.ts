import type { PhoneChangeStatus } from '../../../common/constants/phone-change-status.js';

export interface PhoneChangeRequest {
  id: string;
  userId: string;
  newPhone: string;
  status: PhoneChangeStatus;
  expiresAt: Date;
  confirmedAt: Date | null;
  createdAt: Date;
}

export const PHONE_CHANGE_REQUEST_REPOSITORY = Symbol('PHONE_CHANGE_REQUEST_REPOSITORY');

export interface PhoneChangeRequestRepository {
  findLatestPending(userId: string, newPhone: string): Promise<PhoneChangeRequest | null>;
  cancelPendingForUser(userId: string, cancelledAt: Date): Promise<void>;
  insert(request: PhoneChangeRequest): Promise<void>;
  update(request: PhoneChangeRequest): Promise<void>;
}
