export const VerificationStatus = {
  Pending: 'PENDING',
  Approved: 'APPROVED',
  Rejected: 'REJECTED',
  ChangesRequested: 'CHANGES_REQUESTED',
} as const;

export type VerificationStatus = (typeof VerificationStatus)[keyof typeof VerificationStatus];

export const VERIFICATION_STATUSES = Object.values(VerificationStatus);

export function isVerificationStatus(value: string): value is VerificationStatus {
  return VERIFICATION_STATUSES.some((status) => status === value);
}
