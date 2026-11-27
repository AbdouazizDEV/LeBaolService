import { Inject, Injectable } from '@nestjs/common';
import { VerificationDocumentStatus } from '../../../common/constants/verification-document-status.js';
import {
  VERIFICATION_DOCUMENT_REPOSITORY,
  type VerificationDocumentRepository,
} from '../domain/verification-document.js';
import { documentLocked, documentNotFound } from '../domain/verifications.errors.js';

@Injectable()
export class DeleteDocumentUseCase {
  constructor(
    @Inject(VERIFICATION_DOCUMENT_REPOSITORY)
    private readonly documents: VerificationDocumentRepository,
  ) {}

  async execute(input: {
    userId: string;
    documentId: string;
  }): Promise<{ id: string; deleted: true }> {
    const document = await this.documents.findById(input.documentId);
    if (!document || document.userId !== input.userId) {
      throw documentNotFound();
    }
    if (document.status === VerificationDocumentStatus.Approved) {
      throw documentLocked();
    }
    await this.documents.delete(document.id);
    return { id: document.id, deleted: true };
  }
}
