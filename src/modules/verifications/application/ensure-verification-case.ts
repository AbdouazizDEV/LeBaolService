import { VerificationStatus } from '../../../common/constants/verification-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import type { VerificationCase, VerificationCaseRepository } from '../domain/verification-case.js';
import { caseLocked } from '../domain/verifications.errors.js';

export async function ensureOpenVerificationCase(input: {
  userId: string;
  cases: VerificationCaseRepository;
  clock: Clock;
  uuids: UuidGenerator;
}): Promise<VerificationCase> {
  const existing = await input.cases.findByUserId(input.userId);
  if (existing) {
    if (
      existing.status === VerificationStatus.Approved ||
      existing.status === VerificationStatus.Rejected
    ) {
      throw caseLocked();
    }
    return existing;
  }

  const now = input.clock.now();
  const created: VerificationCase = {
    id: input.uuids.next(),
    userId: input.userId,
    status: VerificationStatus.Pending,
    rejectionReason: null,
    changesRequestedNote: null,
    submittedAt: null,
    reviewedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  await input.cases.insert(created);
  return created;
}
