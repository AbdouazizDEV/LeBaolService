import { Injectable } from '@nestjs/common';
import { isDataExportStatus } from '../../../common/constants/data-export-status.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type {
  DataExportRequest,
  DataExportRequestRepository,
} from '../domain/data-export-request.js';
import { DataExportRequestOrmEntity } from './data-export-request.orm-entity.js';

@Injectable()
export class TypeOrmDataExportRequestRepository implements DataExportRequestRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async insert(request: DataExportRequest): Promise<void> {
    if (!isDataExportStatus(request.status)) {
      throw new Error(`Statut d'export inconnu: ${String(request.status)}`);
    }

    await this.unitOfWork.manager().insert(DataExportRequestOrmEntity, {
      id: request.id,
      userId: request.userId,
      status: request.status,
      format: request.format,
      requestedAt: request.requestedAt,
      completedAt: request.completedAt,
      expiresAt: request.expiresAt,
    });
  }
}
