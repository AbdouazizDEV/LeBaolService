import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import { SESSION_REPOSITORY, type SessionRepository } from '../domain/auth-session.js';
import { sessionNotFound } from '../domain/auth.errors.js';

@Injectable()
export class RevokeSessionUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(input: {
    userId: string;
    sessionId: string;
  }): Promise<{ id: string; revoked: true }> {
    const session = await this.sessions.findById(input.sessionId);
    if (!session || session.userId !== input.userId) {
      throw sessionNotFound();
    }

    if (!session.revokedAt) {
      await this.sessions.revoke(session.id, this.clock.now());
    }

    return { id: session.id, revoked: true };
  }
}
