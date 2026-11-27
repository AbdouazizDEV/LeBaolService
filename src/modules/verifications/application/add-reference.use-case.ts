import { Inject, Injectable } from '@nestjs/common';
import { VerificationReferenceStatus } from '../../../common/constants/verification-reference-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import {
  VERIFICATION_CASE_REPOSITORY,
  type VerificationCaseRepository,
} from '../domain/verification-case.js';
import {
  VERIFICATION_REFERENCE_REPOSITORY,
  type VerificationReferenceRepository,
} from '../domain/verification-reference.js';
import { ensureOpenVerificationCase } from './ensure-verification-case.js';
import {
  assertContactName,
  assertContactPhone,
  assertOptionalText,
  assertYearsWorked,
  toReferenceView,
  type VerificationReferenceView,
} from './verification.mapper.js';
import { VERIFICATIONS_POLICY, type VerificationsPolicy } from './verifications-policy.js';

@Injectable()
export class AddReferenceUseCase {
  constructor(
    @Inject(VERIFICATION_CASE_REPOSITORY) private readonly cases: VerificationCaseRepository,
    @Inject(VERIFICATION_REFERENCE_REPOSITORY)
    private readonly references: VerificationReferenceRepository,
    @Inject(VERIFICATIONS_POLICY) private readonly policy: VerificationsPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(input: {
    userId: string;
    contactName: string;
    contactPhone: string;
    relationship?: string;
    yearsWorked?: number;
    notes?: string;
  }): Promise<VerificationReferenceView> {
    const verificationCase = await ensureOpenVerificationCase({
      userId: input.userId,
      cases: this.cases,
      clock: this.clock,
      uuids: this.uuids,
    });

    const now = this.clock.now();
    const reference = {
      id: this.uuids.next(),
      caseId: verificationCase.id,
      userId: input.userId,
      contactName: assertContactName(input.contactName),
      contactPhone: assertContactPhone(input.contactPhone),
      relationship:
        assertOptionalText(input.relationship, this.policy.relationshipMaxLength, 'relationship') ??
        null,
      yearsWorked: assertYearsWorked(input.yearsWorked, this.policy) ?? null,
      notes: assertOptionalText(input.notes, this.policy.referenceNotesMaxLength, 'notes') ?? null,
      status: VerificationReferenceStatus.Pending,
      createdAt: now,
      updatedAt: now,
    };
    await this.references.insert(reference);
    return toReferenceView(reference);
  }
}
