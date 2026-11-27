import type { UserRole } from '../../../common/constants/user-role.js';

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
  sessionId: string;
  locale: string;
}
