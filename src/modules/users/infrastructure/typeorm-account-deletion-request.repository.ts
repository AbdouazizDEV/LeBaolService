import { Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import {
  AccountDeletionStatus,
  isAccountDeletionStatus,
} from '../../../common/constants/account-deletion-status.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type {
  AccountDeletionRequest,
  AccountDeletionRequestRepository,
} from '../domain/account-deletion-request.js';
import { AccountDeletionRequestOrmEntity } from './account-deletion-request.orm-entity.js';

@Injectable()
export class TypeOrmAccountDeletionRequestRepository implements AccountDeletionRequestRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async findOpenByUserId(userId: string): Promise<AccountDeletionRequest | null> {
    const row = await this.unitOfWork.manager().findOne(AccountDeletionRequestOrmEntity, {
      where: {
        userId,
        status: In([AccountDeletionStatus.Requested, AccountDeletionStatus.Scheduled]),
      },
      order: { requestedAt: 'DESC' },
    });
    return row ? toRequest(row) : null;
  }

  async insert(request: AccountDeletionRequest): Promise<void> {
    await this.unitOfWork.manager().insert(AccountDeletionRequestOrmEntity, {
      id: request.id,
      userId: request.userId,
      status: request.status,
      reason: request.reason,
      requestedAt: request.requestedAt,
      scheduledFor: request.scheduledFor,
      processedAt: request.processedAt,
      cancelledAt: request.cancelledAt,
    });
  }
}

function toRequest(row: AccountDeletionRequestOrmEntity): AccountDeletionRequest {
  if (!isAccountDeletionStatus(row.status)) {
    throw new Error(`Statut de suppression inconnu: ${row.status}`);
  }

  return {
    id: row.id,
    userId: row.userId,
    status: row.status,
    reason: row.reason,
    requestedAt: row.requestedAt,
    scheduledFor: row.scheduledFor,
    processedAt: row.processedAt,
    cancelledAt: row.cancelledAt,
  };
}
