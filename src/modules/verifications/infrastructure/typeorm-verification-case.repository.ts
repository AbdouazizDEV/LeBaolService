import { Injectable } from '@nestjs/common';
import {
  VerificationStatus,
  isVerificationStatus,
} from '../../../common/constants/verification-status.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type { VerificationCase, VerificationCaseRepository } from '../domain/verification-case.js';
import { VerificationCaseOrmEntity } from './verification-case.orm-entity.js';

@Injectable()
export class TypeOrmVerificationCaseRepository implements VerificationCaseRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async findByUserId(userId: string): Promise<VerificationCase | null> {
    const row = await this.unitOfWork
      .manager()
      .findOne(VerificationCaseOrmEntity, { where: { userId } });
    return row ? toDomain(row) : null;
  }

  async findById(id: string): Promise<VerificationCase | null> {
    const row = await this.unitOfWork
      .manager()
      .findOne(VerificationCaseOrmEntity, { where: { id } });
    return row ? toDomain(row) : null;
  }

  async insert(verificationCase: VerificationCase): Promise<void> {
    await this.unitOfWork.manager().insert(VerificationCaseOrmEntity, toRow(verificationCase));
  }

  async update(verificationCase: VerificationCase): Promise<void> {
    await this.unitOfWork
      .manager()
      .update(VerificationCaseOrmEntity, { id: verificationCase.id }, toRow(verificationCase));
  }
}

function toRow(verificationCase: VerificationCase): VerificationCaseOrmEntity {
  return {
    id: verificationCase.id,
    userId: verificationCase.userId,
    status: verificationCase.status,
    rejectionReason: verificationCase.rejectionReason,
    changesRequestedNote: verificationCase.changesRequestedNote,
    submittedAt: verificationCase.submittedAt,
    reviewedAt: verificationCase.reviewedAt,
    createdAt: verificationCase.createdAt,
    updatedAt: verificationCase.updatedAt,
  };
}

function toDomain(row: VerificationCaseOrmEntity): VerificationCase {
  return {
    id: row.id,
    userId: row.userId,
    status: parseStatus(row.status),
    rejectionReason: row.rejectionReason,
    changesRequestedNote: row.changesRequestedNote,
    submittedAt: row.submittedAt,
    reviewedAt: row.reviewedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function parseStatus(value: string): VerificationStatus {
  if (!isVerificationStatus(value)) {
    throw new Error('Statut de vérification stocké inconnu');
  }
  return value;
}
