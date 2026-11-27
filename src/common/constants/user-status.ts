export const UserStatus = {
  Pending: 'PENDING',
  Active: 'ACTIVE',
  Suspended: 'SUSPENDED',
} as const;

export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];

const USER_STATUSES = Object.values(UserStatus);

export function isUserStatus(value: string): value is UserStatus {
  return USER_STATUSES.some((status) => status === value);
}
