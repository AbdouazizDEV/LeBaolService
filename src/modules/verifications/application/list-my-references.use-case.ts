import { Inject, Injectable } from '@nestjs/common';
import {
  VERIFICATION_REFERENCE_REPOSITORY,
  type VerificationReferenceRepository,
} from '../domain/verification-reference.js';
import { toReferenceView, type VerificationReferenceView } from './verification.mapper.js';

@Injectable()
export class ListMyReferencesUseCase {
  constructor(
    @Inject(VERIFICATION_REFERENCE_REPOSITORY)
    private readonly references: VerificationReferenceRepository,
  ) {}

  async execute(userId: string): Promise<{ items: VerificationReferenceView[] }> {
    const rows = await this.references.listByUserId(userId);
    return { items: rows.map(toReferenceView) };
  }
}
