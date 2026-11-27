export const UserRole = {
  Employer: 'EMPLOYER',
  Employee: 'EMPLOYEE',
  Admin: 'ADMIN',
  SuperAdmin: 'SUPER_ADMIN',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

const USER_ROLES = Object.values(UserRole);

export function isUserRole(value: string): value is UserRole {
  return USER_ROLES.some((role) => role === value);
}
