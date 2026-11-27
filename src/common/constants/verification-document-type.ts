export const VerificationDocumentType = {
  IdentityCard: 'IDENTITY_CARD',
  Passport: 'PASSPORT',
  ResidencePermit: 'RESIDENCE_PERMIT',
  ProofOfAddress: 'PROOF_OF_ADDRESS',
  Other: 'OTHER',
} as const;

export type VerificationDocumentType =
  (typeof VerificationDocumentType)[keyof typeof VerificationDocumentType];

export const VERIFICATION_DOCUMENT_TYPES = Object.values(VerificationDocumentType);

export function isVerificationDocumentType(value: string): value is VerificationDocumentType {
  return VERIFICATION_DOCUMENT_TYPES.some((type) => type === value);
}

export const IDENTITY_DOCUMENT_TYPES: readonly VerificationDocumentType[] = [
  VerificationDocumentType.IdentityCard,
  VerificationDocumentType.Passport,
  VerificationDocumentType.ResidencePermit,
];

export function isIdentityDocumentType(value: string): boolean {
  return IDENTITY_DOCUMENT_TYPES.some((type) => type === value);
}
