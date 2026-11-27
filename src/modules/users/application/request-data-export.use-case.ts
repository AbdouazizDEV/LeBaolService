import { Inject, Injectable } from '@nestjs/common';
import { DataExportStatus } from '../../../common/constants/data-export-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import { addDays } from '../../../shared/domain/time.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  DATA_EXPORT_REQUEST_REPOSITORY,
  type DataExportRequestRepository,
} from '../domain/data-export-request.js';
import { accountNotFound } from '../domain/users.errors.js';
import { USERS_POLICY, type UsersPolicy } from './users-policy.js';

@Injectable()
export class RequestDataExportUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(DATA_EXPORT_REQUEST_REPOSITORY)
    private readonly exports: DataExportRequestRepository,
    @Inject(USERS_POLICY) private readonly policy: UsersPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(userId: string): Promise<{
    id: string;
    status: DataExportStatus;
    requestedAt: Date;
    expiresAt: Date;
  }> {
    const user = await this.users.findById(userId);
    if (!user || user.deletedAt) {
      throw accountNotFound();
    }

    const now = this.clock.now();
    const expiresAt = addDays(now, this.policy.dataExportRetentionDays);
    const request = {
      id: this.uuids.next(),
      userId,
      status: DataExportStatus.Requested,
      format: this.policy.dataExportFormat,
      requestedAt: now,
      completedAt: null,
      expiresAt,
    };
    await this.exports.insert(request);

    return {
      id: request.id,
      status: request.status,
      requestedAt: request.requestedAt,
      expiresAt,
    };
  }
}
