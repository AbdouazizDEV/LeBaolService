import { Inject, Injectable } from '@nestjs/common';
import { AccountDeletionStatus } from '../../../common/constants/account-deletion-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import { addDays } from '../../../shared/domain/time.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  ACCOUNT_DELETION_REQUEST_REPOSITORY,
  type AccountDeletionRequestRepository,
} from '../domain/account-deletion-request.js';
import { accountNotFound, deletionAlreadyRequested } from '../domain/users.errors.js';
import { USERS_POLICY, type UsersPolicy } from './users-policy.js';

@Injectable()
export class RequestAccountDeletionUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(ACCOUNT_DELETION_REQUEST_REPOSITORY)
    private readonly deletions: AccountDeletionRequestRepository,
    @Inject(USERS_POLICY) private readonly policy: UsersPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(input: {
    userId: string;
    reason?: string;
  }): Promise<{ id: string; status: AccountDeletionStatus; scheduledFor: Date }> {
    const user = await this.users.findById(input.userId);
    if (!user || user.deletedAt) {
      throw accountNotFound();
    }

    const open = await this.deletions.findOpenByUserId(input.userId);
    if (open) {
      throw deletionAlreadyRequested();
    }

    const now = this.clock.now();
    const scheduledFor = addDays(now, this.policy.accountDeletionGraceDays);
    const reason = input.reason?.trim() ? input.reason.trim() : null;
    const request = {
      id: this.uuids.next(),
      userId: input.userId,
      status: AccountDeletionStatus.Scheduled,
      reason,
      requestedAt: now,
      scheduledFor,
      processedAt: null,
      cancelledAt: null,
    };
    await this.deletions.insert(request);

    return {
      id: request.id,
      status: request.status,
      scheduledFor: request.scheduledFor,
    };
  }
}
