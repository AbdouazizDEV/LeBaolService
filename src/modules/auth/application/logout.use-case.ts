import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { SecretDigest } from '../../../shared/domain/secret-digest.port.js';
import { SECRET_DIGEST } from '../../../shared/domain/secret-digest.port.js';
import { SESSION_REPOSITORY, type SessionRepository } from '../domain/auth-session.js';
import { unauthorized } from '../domain/auth.errors.js';
import { TOKEN_ISSUER, type TokenIssuer } from '../domain/token-issuer.port.js';

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(TOKEN_ISSUER) private readonly tokens: TokenIssuer,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    @Inject(SECRET_DIGEST) private readonly digest: SecretDigest,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(input: {
    userId: string;
    sessionId: string;
    refreshToken: string;
  }): Promise<{ revoked: true }> {
    const payload = await this.tokens.verifyRefresh(input.refreshToken);
    if (payload.userId !== input.userId || payload.sessionId !== input.sessionId) {
      throw unauthorized();
    }

    const session = await this.sessions.findById(payload.sessionId);
    if (!session || session.userId !== input.userId) {
      throw unauthorized();
    }

    if (session.revokedAt) {
      return { revoked: true };
    }

    if (!this.digest.verify(input.refreshToken, session.refreshTokenHash)) {
      throw unauthorized();
    }

    await this.sessions.revoke(session.id, this.clock.now());
    return { revoked: true };
  }
}
