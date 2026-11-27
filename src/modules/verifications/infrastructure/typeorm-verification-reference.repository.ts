import { Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import {
  VerificationReferenceStatus,
  isVerificationReferenceStatus,
} from '../../../common/constants/verification-reference-status.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type {
  VerificationReference,
  VerificationReferenceRepository,
} from '../domain/verification-reference.js';
import { VerificationReferenceOrmEntity } from './verification-reference.orm-entity.js';

@Injectable()
export class TypeOrmVerificationReferenceRepository implements VerificationReferenceRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async listByUserId(userId: string): Promise<VerificationReference[]> {
    const rows = await this.unitOfWork.manager().find(VerificationReferenceOrmEntity, {
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return rows.map(toDomain);
  }

  async findById(id: string): Promise<VerificationReference | null> {
    const row = await this.unitOfWork
      .manager()
      .findOne(VerificationReferenceOrmEntity, { where: { id } });
    return row ? toDomain(row) : null;
  }

  async insert(reference: VerificationReference): Promise<void> {
    await this.unitOfWork.manager().insert(VerificationReferenceOrmEntity, toRow(reference));
  }

  async delete(id: string): Promise<void> {
    await this.unitOfWork.manager().delete(VerificationReferenceOrmEntity, { id });
  }

  async countByUserId(userId: string): Promise<number> {
    return this.unitOfWork.manager().count(VerificationReferenceOrmEntity, { where: { userId } });
  }

  async countByUserIdAndStatuses(
    userId: string,
    statuses: readonly VerificationReferenceStatus[],
  ): Promise<number> {
    if (statuses.length === 0) {
      return 0;
    }
    return this.unitOfWork.manager().count(VerificationReferenceOrmEntity, {
      where: { userId, status: In([...statuses]) },
    });
  }
}

function toRow(reference: VerificationReference): VerificationReferenceOrmEntity {
  return {
    id: reference.id,
    caseId: reference.caseId,
    userId: reference.userId,
    contactName: reference.contactName,
    contactPhone: reference.contactPhone,
    relationship: reference.relationship,
    yearsWorked: reference.yearsWorked,
    notes: reference.notes,
    status: reference.status,
    createdAt: reference.createdAt,
    updatedAt: reference.updatedAt,
  };
}

function toDomain(row: VerificationReferenceOrmEntity): VerificationReference {
  return {
    id: row.id,
    caseId: row.caseId,
    userId: row.userId,
    contactName: row.contactName,
    contactPhone: row.contactPhone,
    relationship: row.relationship,
    yearsWorked: row.yearsWorked,
    notes: row.notes,
    status: parseReferenceStatus(row.status),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function parseReferenceStatus(value: string): VerificationReferenceStatus {
  if (!isVerificationReferenceStatus(value)) {
    throw new Error('Statut de référence stocké inconnu');
  }
  return value;
}
