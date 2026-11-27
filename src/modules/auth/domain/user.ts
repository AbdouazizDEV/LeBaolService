import type { UserRole } from '../../../common/constants/user-role.js';
import type { UserStatus } from '../../../common/constants/user-status.js';

export interface User {
  id: string;
  role: UserRole;
  status: UserStatus;
  phone: string;
  email: string | null;
  passwordHash: string;
  firstName: string;
  lastName: string;
  locale: string;
  photoMediaId: string | null;
  phoneVerifiedAt: Date | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByPhone(phone: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  insert(user: User): Promise<void>;
  update(user: User): Promise<void>;
}
