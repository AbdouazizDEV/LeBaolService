export const VerificationDocumentStatus = {
  Pending: 'PENDING',
  Approved: 'APPROVED',
  Rejected: 'REJECTED',
} as const;

export type VerificationDocumentStatus =
  (typeof VerificationDocumentStatus)[keyof typeof VerificationDocumentStatus];

export const VERIFICATION_DOCUMENT_STATUSES = Object.values(VerificationDocumentStatus);

export function isVerificationDocumentStatus(value: string): value is VerificationDocumentStatus {
  return VERIFICATION_DOCUMENT_STATUSES.some((status) => status === value);
}
