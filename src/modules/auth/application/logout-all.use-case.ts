import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import { SESSION_REPOSITORY, type SessionRepository } from '../domain/auth-session.js';

@Injectable()
export class LogoutAllUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(input: { userId: string }): Promise<{ revoked: true }> {
    await this.sessions.revokeAllForUser(input.userId, this.clock.now());
    return { revoked: true };
  }
}
