/** Identifiant de contrat d'API pour le format d'export phase 1. */
export const DataExportFormat = {
  Json: 'json',
} as const;

export type DataExportFormat = (typeof DataExportFormat)[keyof typeof DataExportFormat];
