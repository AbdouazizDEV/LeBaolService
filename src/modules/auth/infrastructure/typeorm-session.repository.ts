import { Injectable } from '@nestjs/common';
import { IsNull, MoreThan } from 'typeorm';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type { AuthSession, SessionRepository } from '../domain/auth-session.js';
import { SessionOrmEntity } from './session.orm-entity.js';

@Injectable()
export class TypeOrmSessionRepository implements SessionRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async findById(id: string): Promise<AuthSession | null> {
    const row = await this.unitOfWork.manager().findOne(SessionOrmEntity, { where: { id } });
    return row ? toSession(row) : null;
  }

  async lockById(id: string): Promise<AuthSession | null> {
    const row = await this.unitOfWork.manager().findOne(SessionOrmEntity, {
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    return row ? toSession(row) : null;
  }

  async listActiveByUserId(userId: string, now: Date): Promise<AuthSession[]> {
    const rows = await this.unitOfWork.manager().find(SessionOrmEntity, {
      where: { userId, revokedAt: IsNull(), expiresAt: MoreThan(now) },
      order: { createdAt: 'DESC' },
    });
    return rows.map(toSession);
  }

  async insert(session: AuthSession): Promise<void> {
    await this.unitOfWork.manager().insert(SessionOrmEntity, toRow(session));
  }

  async markReplaced(
    sessionId: string,
    replacedBySessionId: string,
    revokedAt: Date,
  ): Promise<void> {
    await this.unitOfWork
      .manager()
      .update(
        SessionOrmEntity,
        { id: sessionId },
        { revokedAt, replacedBySessionId, lastUsedAt: revokedAt },
      );
  }

  async revoke(sessionId: string, revokedAt: Date): Promise<void> {
    await this.unitOfWork.manager().update(SessionOrmEntity, { id: sessionId }, { revokedAt });
  }

  async revokeAllForUser(userId: string, revokedAt: Date): Promise<void> {
    await this.revokeWhere('user_id = :userId AND revoked_at IS NULL', { userId }, revokedAt);
  }

  async revokeAllExcept(userId: string, sessionId: string, revokedAt: Date): Promise<void> {
    await this.revokeWhere(
      'user_id = :userId AND id <> :sessionId AND revoked_at IS NULL',
      { userId, sessionId },
      revokedAt,
    );
  }

  async revokeFamily(familyId: string, revokedAt: Date): Promise<void> {
    await this.revokeWhere('family_id = :familyId AND revoked_at IS NULL', { familyId }, revokedAt);
  }

  private async revokeWhere(
    condition: string,
    parameters: Record<string, string>,
    revokedAt: Date,
  ): Promise<void> {
    await this.unitOfWork
      .manager()
      .createQueryBuilder()
      .update(SessionOrmEntity)
      .set({ revokedAt })
      .where(condition, parameters)
      .execute();
  }
}

function toRow(session: AuthSession): SessionOrmEntity {
  return { ...session };
}

function toSession(row: SessionOrmEntity): AuthSession {
  return { ...row };
}
