import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { PasswordHasher } from '../../../shared/domain/password-hasher.port.js';
import { PASSWORD_HASHER } from '../../../shared/domain/password-hasher.port.js';
import type { UnitOfWork } from '../../../shared/domain/unit-of-work.port.js';
import { UNIT_OF_WORK } from '../../../shared/domain/unit-of-work.port.js';
import { SESSION_REPOSITORY, type SessionRepository } from '../domain/auth-session.js';
import { currentPasswordInvalid, passwordReused, unauthorized } from '../domain/auth.errors.js';
import { USER_REPOSITORY, type UserRepository } from '../domain/user.js';
import { assertPasswordLength } from './auth.mapper.js';
import { AUTH_POLICY, type AuthPolicy } from './auth-policy.js';

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    @Inject(AUTH_POLICY) private readonly policy: AuthPolicy,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    @Inject(PASSWORD_HASHER) private readonly passwords: PasswordHasher,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(input: {
    userId: string;
    sessionId: string;
    currentPassword: string;
    newPassword: string;
  }): Promise<{ changed: true }> {
    assertPasswordLength(input.newPassword, this.policy);
    const user = await this.users.findById(input.userId);
    if (!user) {
      throw unauthorized();
    }

    const currentMatches = await this.passwords.verify(input.currentPassword, user.passwordHash);
    if (!currentMatches) {
      throw currentPasswordInvalid();
    }

    if (await this.passwords.verify(input.newPassword, user.passwordHash)) {
      throw passwordReused();
    }

    const now = this.clock.now();
    user.passwordHash = await this.passwords.hash(input.newPassword);
    user.updatedAt = now;
    await this.unitOfWork.run(async () => {
      await this.users.update(user);
      await this.sessions.revokeAllExcept(user.id, input.sessionId, now);
    });

    return { changed: true };
  }
}
