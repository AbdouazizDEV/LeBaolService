import type { DataExportStatus } from '../../../common/constants/data-export-status.js';

export interface DataExportRequest {
  id: string;
  userId: string;
  status: DataExportStatus;
  format: string;
  requestedAt: Date;
  completedAt: Date | null;
  expiresAt: Date | null;
}

export const DATA_EXPORT_REQUEST_REPOSITORY = Symbol('DATA_EXPORT_REQUEST_REPOSITORY');

export interface DataExportRequestRepository {
  insert(request: DataExportRequest): Promise<void>;
}
