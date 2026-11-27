import { Inject, Injectable } from '@nestjs/common';
import { VerificationReferenceStatus } from '../../../common/constants/verification-reference-status.js';
import {
  VERIFICATION_REFERENCE_REPOSITORY,
  type VerificationReferenceRepository,
} from '../domain/verification-reference.js';
import { referenceLocked, referenceNotFound } from '../domain/verifications.errors.js';

@Injectable()
export class DeleteReferenceUseCase {
  constructor(
    @Inject(VERIFICATION_REFERENCE_REPOSITORY)
    private readonly references: VerificationReferenceRepository,
  ) {}

  async execute(input: {
    userId: string;
    referenceId: string;
  }): Promise<{ id: string; deleted: true }> {
    const reference = await this.references.findById(input.referenceId);
    if (!reference || reference.userId !== input.userId) {
      throw referenceNotFound();
    }
    if (reference.status === VerificationReferenceStatus.Verified) {
      throw referenceLocked();
    }
    await this.references.delete(reference.id);
    return { id: reference.id, deleted: true };
  }
}
