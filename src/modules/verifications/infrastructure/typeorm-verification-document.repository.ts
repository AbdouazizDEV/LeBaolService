import { Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import { DocumentSide, isDocumentSide } from '../../../common/constants/document-side.js';
import {
  VerificationDocumentStatus,
  isVerificationDocumentStatus,
} from '../../../common/constants/verification-document-status.js';
import {
  IDENTITY_DOCUMENT_TYPES,
  VerificationDocumentType,
  isVerificationDocumentType,
} from '../../../common/constants/verification-document-type.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type {
  VerificationDocument,
  VerificationDocumentRepository,
} from '../domain/verification-document.js';
import { VerificationDocumentOrmEntity } from './verification-document.orm-entity.js';

@Injectable()
export class TypeOrmVerificationDocumentRepository implements VerificationDocumentRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async listByUserId(userId: string): Promise<VerificationDocument[]> {
    const rows = await this.unitOfWork.manager().find(VerificationDocumentOrmEntity, {
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return rows.map(toDomain);
  }

  async findById(id: string): Promise<VerificationDocument | null> {
    const row = await this.unitOfWork
      .manager()
      .findOne(VerificationDocumentOrmEntity, { where: { id } });
    return row ? toDomain(row) : null;
  }

  async insert(document: VerificationDocument): Promise<void> {
    await this.unitOfWork.manager().insert(VerificationDocumentOrmEntity, toRow(document));
  }

  async delete(id: string): Promise<void> {
    await this.unitOfWork.manager().delete(VerificationDocumentOrmEntity, { id });
  }

  async countByUserId(userId: string): Promise<number> {
    return this.unitOfWork.manager().count(VerificationDocumentOrmEntity, { where: { userId } });
  }

  async countByUserIdAndStatuses(
    userId: string,
    statuses: readonly VerificationDocumentStatus[],
  ): Promise<number> {
    if (statuses.length === 0) {
      return 0;
    }
    return this.unitOfWork.manager().count(VerificationDocumentOrmEntity, {
      where: { userId, status: In([...statuses]) },
    });
  }

  async countIdentityByUserId(userId: string): Promise<number> {
    return this.unitOfWork.manager().count(VerificationDocumentOrmEntity, {
      where: { userId, documentType: In([...IDENTITY_DOCUMENT_TYPES]) },
    });
  }
}

function toRow(document: VerificationDocument): VerificationDocumentOrmEntity {
  return {
    id: document.id,
    caseId: document.caseId,
    userId: document.userId,
    mediaId: document.mediaId,
    documentType: document.documentType,
    side: document.side,
    status: document.status,
    encryptedMediaUrl: document.encryptedMediaUrl,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

function toDomain(row: VerificationDocumentOrmEntity): VerificationDocument {
  return {
    id: row.id,
    caseId: row.caseId,
    userId: row.userId,
    mediaId: row.mediaId,
    documentType: parseDocumentType(row.documentType),
    side: parseSide(row.side),
    status: parseDocumentStatus(row.status),
    encryptedMediaUrl: row.encryptedMediaUrl,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function parseDocumentType(value: string): VerificationDocumentType {
  if (!isVerificationDocumentType(value)) {
    throw new Error('Type de document stocké inconnu');
  }
  return value;
}

function parseDocumentStatus(value: string): VerificationDocumentStatus {
  if (!isVerificationDocumentStatus(value)) {
    throw new Error('Statut de document stocké inconnu');
  }
  return value;
}

function parseSide(value: string | null): DocumentSide | null {
  if (value === null) {
    return null;
  }
  if (!isDocumentSide(value)) {
    throw new Error('Face de document stockée inconnue');
  }
  return value;
}
