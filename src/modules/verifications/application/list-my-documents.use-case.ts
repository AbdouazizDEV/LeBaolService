import { Inject, Injectable } from '@nestjs/common';
import {
  VERIFICATION_DOCUMENT_REPOSITORY,
  type VerificationDocumentRepository,
} from '../domain/verification-document.js';
import { toDocumentView, type VerificationDocumentView } from './verification.mapper.js';

@Injectable()
export class ListMyDocumentsUseCase {
  constructor(
    @Inject(VERIFICATION_DOCUMENT_REPOSITORY)
    private readonly documents: VerificationDocumentRepository,
  ) {}

  async execute(userId: string): Promise<{ items: VerificationDocumentView[] }> {
    const rows = await this.documents.listByUserId(userId);
    return { items: rows.map(toDocumentView) };
  }
}
