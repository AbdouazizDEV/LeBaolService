import { Injectable } from '@nestjs/common';
import {
  PhoneChangeStatus,
  isPhoneChangeStatus,
} from '../../../common/constants/phone-change-status.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type {
  PhoneChangeRequest,
  PhoneChangeRequestRepository,
} from '../domain/phone-change-request.js';
import { PhoneChangeRequestOrmEntity } from './phone-change-request.orm-entity.js';

@Injectable()
export class TypeOrmPhoneChangeRequestRepository implements PhoneChangeRequestRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async findLatestPending(userId: string, newPhone: string): Promise<PhoneChangeRequest | null> {
    const row = await this.unitOfWork.manager().findOne(PhoneChangeRequestOrmEntity, {
      where: { userId, newPhone, status: PhoneChangeStatus.Pending },
      order: { createdAt: 'DESC' },
    });
    return row ? toRequest(row) : null;
  }

  async cancelPendingForUser(userId: string, cancelledAt: Date): Promise<void> {
    await this.unitOfWork
      .manager()
      .update(
        PhoneChangeRequestOrmEntity,
        { userId, status: PhoneChangeStatus.Pending },
        { status: PhoneChangeStatus.Cancelled, confirmedAt: cancelledAt },
      );
  }

  async insert(request: PhoneChangeRequest): Promise<void> {
    await this.unitOfWork.manager().insert(PhoneChangeRequestOrmEntity, toRow(request));
  }

  async update(request: PhoneChangeRequest): Promise<void> {
    await this.unitOfWork
      .manager()
      .update(PhoneChangeRequestOrmEntity, { id: request.id }, toRow(request));
  }
}

function toRow(request: PhoneChangeRequest): PhoneChangeRequestOrmEntity {
  return {
    id: request.id,
    userId: request.userId,
    newPhone: request.newPhone,
    status: request.status,
    expiresAt: request.expiresAt,
    confirmedAt: request.confirmedAt,
    createdAt: request.createdAt,
  };
}

function toRequest(row: PhoneChangeRequestOrmEntity): PhoneChangeRequest {
  if (!isPhoneChangeStatus(row.status)) {
    throw new Error(`Statut de changement de téléphone inconnu: ${row.status}`);
  }

  return {
    id: row.id,
    userId: row.userId,
    newPhone: row.newPhone,
    status: row.status,
    expiresAt: row.expiresAt,
    confirmedAt: row.confirmedAt,
    createdAt: row.createdAt,
  };
}
