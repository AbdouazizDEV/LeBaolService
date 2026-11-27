export const VerificationReferenceStatus = {
  Pending: 'PENDING',
  Verified: 'VERIFIED',
  Rejected: 'REJECTED',
} as const;

export type VerificationReferenceStatus =
  (typeof VerificationReferenceStatus)[keyof typeof VerificationReferenceStatus];

export const VERIFICATION_REFERENCE_STATUSES = Object.values(VerificationReferenceStatus);

export function isVerificationReferenceStatus(value: string): value is VerificationReferenceStatus {
  return VERIFICATION_REFERENCE_STATUSES.some((status) => status === value);
}
