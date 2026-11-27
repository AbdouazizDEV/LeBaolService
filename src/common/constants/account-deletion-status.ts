export const AccountDeletionStatus = {
  Requested: 'REQUESTED',
  Scheduled: 'SCHEDULED',
  Cancelled: 'CANCELLED',
  Completed: 'COMPLETED',
} as const;

export type AccountDeletionStatus =
  (typeof AccountDeletionStatus)[keyof typeof AccountDeletionStatus];

export function isAccountDeletionStatus(value: string): value is AccountDeletionStatus {
  return Object.values(AccountDeletionStatus).some((status) => status === value);
}
