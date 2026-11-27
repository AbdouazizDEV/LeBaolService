import { Inject, Injectable } from '@nestjs/common';
import { UserRole } from '../../../common/constants/user-role.js';
import { VerificationStatus } from '../../../common/constants/verification-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import {
  EMPLOYEE_PROFILE_REPOSITORY,
  type EmployeeProfileRepository,
} from '../../employees/domain/employee-profile.js';
import {
  VERIFICATION_CASE_REPOSITORY,
  type VerificationCaseRepository,
} from '../domain/verification-case.js';
import {
  VERIFICATION_DOCUMENT_REPOSITORY,
  type VerificationDocumentRepository,
} from '../domain/verification-document.js';
import {
  VERIFICATION_REFERENCE_REPOSITORY,
  type VerificationReferenceRepository,
} from '../domain/verification-reference.js';
import { caseLocked, verificationIncomplete } from '../domain/verifications.errors.js';
import { ensureOpenVerificationCase } from './ensure-verification-case.js';
import { VERIFICATIONS_POLICY, type VerificationsPolicy } from './verifications-policy.js';

export interface SubmitVerificationView {
  verificationId: string;
  status: string;
  submittedAt: Date;
  documentsCount: number;
  referencesCount: number;
}

@Injectable()
export class SubmitVerificationUseCase {
  constructor(
    @Inject(VERIFICATION_CASE_REPOSITORY) private readonly cases: VerificationCaseRepository,
    @Inject(VERIFICATION_DOCUMENT_REPOSITORY)
    private readonly documents: VerificationDocumentRepository,
    @Inject(VERIFICATION_REFERENCE_REPOSITORY)
    private readonly references: VerificationReferenceRepository,
    @Inject(EMPLOYEE_PROFILE_REPOSITORY) private readonly profiles: EmployeeProfileRepository,
    @Inject(VERIFICATIONS_POLICY) private readonly policy: VerificationsPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(input: { userId: string; role: UserRole }): Promise<SubmitVerificationView> {
    if (input.role !== UserRole.Employee) {
      throw caseLocked();
    }

    const verificationCase = await ensureOpenVerificationCase({
      userId: input.userId,
      cases: this.cases,
      clock: this.clock,
      uuids: this.uuids,
    });

    if (
      verificationCase.status !== VerificationStatus.Pending &&
      verificationCase.status !== VerificationStatus.ChangesRequested
    ) {
      throw caseLocked();
    }

    const identityCount = await this.documents.countIdentityByUserId(input.userId);
    if (identityCount < this.policy.minIdentityDocuments) {
      throw verificationIncomplete('identityDocuments');
    }

    const referencesCount = await this.references.countByUserId(input.userId);
    if (referencesCount < this.policy.minReferences) {
      throw verificationIncomplete('references');
    }

    const now = this.clock.now();
    verificationCase.status = VerificationStatus.Pending;
    verificationCase.submittedAt = now;
    verificationCase.rejectionReason = null;
    verificationCase.changesRequestedNote = null;
    verificationCase.reviewedAt = null;
    verificationCase.updatedAt = now;
    await this.cases.update(verificationCase);

    const profile = await this.profiles.findByUserId(input.userId);
    if (profile) {
      profile.verificationStatus = VerificationStatus.Pending;
      profile.verifiedBadge = false;
      profile.updatedAt = now;
      await this.profiles.update(profile);
    }

    const documentsCount = await this.documents.countByUserId(input.userId);
    return {
      verificationId: verificationCase.id,
      status: verificationCase.status,
      submittedAt: now,
      documentsCount,
      referencesCount,
    };
  }
}
