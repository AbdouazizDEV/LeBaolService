import type { VerificationStatus } from '../../../common/constants/verification-status.js';

export interface VerificationCase {
  id: string;
  userId: string;
  status: VerificationStatus;
  rejectionReason: string | null;
  changesRequestedNote: string | null;
  submittedAt: Date | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export const VERIFICATION_CASE_REPOSITORY = Symbol('VERIFICATION_CASE_REPOSITORY');

export interface VerificationCaseRepository {
  findByUserId(userId: string): Promise<VerificationCase | null>;
  findById(id: string): Promise<VerificationCase | null>;
  insert(verificationCase: VerificationCase): Promise<void>;
  update(verificationCase: VerificationCase): Promise<void>;
}
