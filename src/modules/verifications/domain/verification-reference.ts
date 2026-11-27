import type { VerificationReferenceStatus } from '../../../common/constants/verification-reference-status.js';

export interface VerificationReference {
  id: string;
  caseId: string;
  userId: string;
  contactName: string;
  contactPhone: string;
  relationship: string | null;
  yearsWorked: number | null;
  notes: string | null;
  status: VerificationReferenceStatus;
  createdAt: Date;
  updatedAt: Date;
}

export const VERIFICATION_REFERENCE_REPOSITORY = Symbol('VERIFICATION_REFERENCE_REPOSITORY');

export interface VerificationReferenceRepository {
  listByUserId(userId: string): Promise<VerificationReference[]>;
  findById(id: string): Promise<VerificationReference | null>;
  insert(reference: VerificationReference): Promise<void>;
  delete(id: string): Promise<void>;
  countByUserId(userId: string): Promise<number>;
  countByUserIdAndStatuses(
    userId: string,
    statuses: readonly VerificationReferenceStatus[],
  ): Promise<number>;
}
