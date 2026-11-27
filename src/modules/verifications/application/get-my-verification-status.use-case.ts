import { Inject, Injectable } from '@nestjs/common';
import { UserRole } from '../../../common/constants/user-role.js';
import { VerificationDocumentStatus } from '../../../common/constants/verification-document-status.js';
import { VerificationReferenceStatus } from '../../../common/constants/verification-reference-status.js';
import { VerificationStatus } from '../../../common/constants/verification-status.js';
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

export interface VerificationStatusView {
  status: string;
  verifiedBadge: boolean;
  rejectionReason: string | null;
  changesRequestedNote: string | null;
  submittedAt: Date | null;
  reviewedAt: Date | null;
  documents: { total: number; pending: number; approved: number };
  references: { total: number; pending: number; verified: number } | null;
}

@Injectable()
export class GetMyVerificationStatusUseCase {
  constructor(
    @Inject(VERIFICATION_CASE_REPOSITORY) private readonly cases: VerificationCaseRepository,
    @Inject(VERIFICATION_DOCUMENT_REPOSITORY)
    private readonly documents: VerificationDocumentRepository,
    @Inject(VERIFICATION_REFERENCE_REPOSITORY)
    private readonly references: VerificationReferenceRepository,
    @Inject(EMPLOYEE_PROFILE_REPOSITORY) private readonly profiles: EmployeeProfileRepository,
  ) {}

  async execute(input: { userId: string; role: UserRole }): Promise<VerificationStatusView> {
    const verificationCase = await this.cases.findByUserId(input.userId);
    const totalDocs = await this.documents.countByUserId(input.userId);
    const pendingDocs = await this.documents.countByUserIdAndStatuses(input.userId, [
      VerificationDocumentStatus.Pending,
    ]);
    const approvedDocs = await this.documents.countByUserIdAndStatuses(input.userId, [
      VerificationDocumentStatus.Approved,
    ]);

    let references: VerificationStatusView['references'] = null;
    if (input.role === UserRole.Employee) {
      const totalRefs = await this.references.countByUserId(input.userId);
      const pendingRefs = await this.references.countByUserIdAndStatuses(input.userId, [
        VerificationReferenceStatus.Pending,
      ]);
      const verifiedRefs = await this.references.countByUserIdAndStatuses(input.userId, [
        VerificationReferenceStatus.Verified,
      ]);
      references = {
        total: totalRefs,
        pending: pendingRefs,
        verified: verifiedRefs,
      };
    }

    let verifiedBadge = false;
    if (input.role === UserRole.Employee) {
      const profile = await this.profiles.findByUserId(input.userId);
      verifiedBadge = profile?.verifiedBadge ?? false;
    }

    return {
      status: verificationCase?.status ?? VerificationStatus.Pending,
      verifiedBadge,
      rejectionReason: verificationCase?.rejectionReason ?? null,
      changesRequestedNote: verificationCase?.changesRequestedNote ?? null,
      submittedAt: verificationCase?.submittedAt ?? null,
      reviewedAt: verificationCase?.reviewedAt ?? null,
      documents: {
        total: totalDocs,
        pending: pendingDocs,
        approved: approvedDocs,
      },
      references,
    };
  }
}
