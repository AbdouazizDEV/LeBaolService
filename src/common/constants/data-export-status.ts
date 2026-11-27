export const DataExportStatus = {
  Requested: 'REQUESTED',
  Processing: 'PROCESSING',
  Ready: 'READY',
  Failed: 'FAILED',
  Expired: 'EXPIRED',
} as const;

export type DataExportStatus = (typeof DataExportStatus)[keyof typeof DataExportStatus];

export function isDataExportStatus(value: string): value is DataExportStatus {
  return Object.values(DataExportStatus).some((status) => status === value);
}
