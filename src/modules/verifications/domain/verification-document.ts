import type { DocumentSide } from '../../../common/constants/document-side.js';
import type { VerificationDocumentStatus } from '../../../common/constants/verification-document-status.js';
import type { VerificationDocumentType } from '../../../common/constants/verification-document-type.js';

export interface VerificationDocument {
  id: string;
  caseId: string;
  userId: string;
  mediaId: string;
  documentType: VerificationDocumentType;
  side: DocumentSide | null;
  status: VerificationDocumentStatus;
  encryptedMediaUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

export const VERIFICATION_DOCUMENT_REPOSITORY = Symbol('VERIFICATION_DOCUMENT_REPOSITORY');

export interface VerificationDocumentRepository {
  listByUserId(userId: string): Promise<VerificationDocument[]>;
  findById(id: string): Promise<VerificationDocument | null>;
  insert(document: VerificationDocument): Promise<void>;
  delete(id: string): Promise<void>;
  countByUserId(userId: string): Promise<number>;
  countByUserIdAndStatuses(
    userId: string,
    statuses: readonly VerificationDocumentStatus[],
  ): Promise<number>;
  countIdentityByUserId(userId: string): Promise<number>;
}
