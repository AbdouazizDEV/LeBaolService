import { Injectable } from '@nestjs/common';
import { isUserRole } from '../../../common/constants/user-role.js';
import { isUserStatus } from '../../../common/constants/user-status.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import { uniqueConstraintName } from '../../../database/unique-constraint.js';
import { emailAlreadyRegistered, phoneAlreadyRegistered } from '../domain/auth.errors.js';
import type { User, UserRepository } from '../domain/user.js';
import { UserOrmEntity } from './user.orm-entity.js';

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async findById(id: string): Promise<User | null> {
    const row = await this.unitOfWork.manager().findOne(UserOrmEntity, { where: { id } });
    return row ? toUser(row) : null;
  }

  async findByPhone(phone: string): Promise<User | null> {
    const row = await this.unitOfWork.manager().findOne(UserOrmEntity, { where: { phone } });
    return row ? toUser(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.unitOfWork.manager().findOne(UserOrmEntity, { where: { email } });
    return row ? toUser(row) : null;
  }

  async insert(user: User): Promise<void> {
    try {
      await this.unitOfWork.manager().insert(UserOrmEntity, toRow(user));
    } catch (error) {
      throw mapUnique(error);
    }
  }

  async update(user: User): Promise<void> {
    await this.unitOfWork.manager().update(UserOrmEntity, { id: user.id }, toRow(user));
  }
}

function toRow(user: User): UserOrmEntity {
  return {
    id: user.id,
    role: user.role,
    status: user.status,
    phone: user.phone,
    email: user.email,
    passwordHash: user.passwordHash,
    firstName: user.firstName,
    lastName: user.lastName,
    locale: user.locale,
    photoMediaId: user.photoMediaId,
    phoneVerifiedAt: user.phoneVerifiedAt,
    deletedAt: user.deletedAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function toUser(row: UserOrmEntity): User {
  if (!isUserRole(row.role) || !isUserStatus(row.status)) {
    throw new Error('Compte stocké avec un rôle ou un statut inconnu');
  }

  return {
    id: row.id,
    role: row.role,
    status: row.status,
    phone: row.phone,
    email: row.email,
    passwordHash: row.passwordHash,
    firstName: row.firstName,
    lastName: row.lastName,
    locale: row.locale,
    photoMediaId: row.photoMediaId,
    phoneVerifiedAt: row.phoneVerifiedAt,
    deletedAt: row.deletedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapUnique(error: unknown): unknown {
  const constraint = uniqueConstraintName(error);
  if (constraint === 'uq_users_phone') {
    return phoneAlreadyRegistered();
  }

  if (constraint === 'uq_users_email') {
    return emailAlreadyRegistered();
  }

  return error;
}
