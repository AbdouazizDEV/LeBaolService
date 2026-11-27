import { Inject, Injectable } from '@nestjs/common';
import { UserStatus } from '../../../common/constants/user-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { SecretDigest } from '../../../shared/domain/secret-digest.port.js';
import { SECRET_DIGEST } from '../../../shared/domain/secret-digest.port.js';
import type { UnitOfWork } from '../../../shared/domain/unit-of-work.port.js';
import { UNIT_OF_WORK } from '../../../shared/domain/unit-of-work.port.js';
import { SESSION_REPOSITORY, type SessionRepository } from '../domain/auth-session.js';
import { refreshReused, unauthorized } from '../domain/auth.errors.js';
import { TOKEN_ISSUER, type TokenIssuer } from '../domain/token-issuer.port.js';
import { USER_REPOSITORY, type UserRepository } from '../domain/user.js';
import type { AuthTokens } from './auth.mapper.js';
import type { ClientContext } from './client-context.js';
import { IssueSession } from './issue-session.js';

@Injectable()
export class RefreshSessionUseCase {
  constructor(
    @Inject(TOKEN_ISSUER) private readonly tokens: TokenIssuer,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(SECRET_DIGEST) private readonly digest: SecretDigest,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
    private readonly issueSession: IssueSession,
  ) {}

  async execute(input: { refreshToken: string; client: ClientContext }): Promise<AuthTokens> {
    const payload = await this.tokens.verifyRefresh(input.refreshToken);
    const rotated = await this.unitOfWork.run(async () => {
      const session = await this.sessions.lockById(payload.sessionId);
      if (!session || session.userId !== payload.userId || session.familyId !== payload.familyId) {
        throw unauthorized();
      }

      const now = this.clock.now();
      const tokenMatches = this.digest.verify(input.refreshToken, session.refreshTokenHash);
      if (session.expiresAt.getTime() <= now.getTime()) {
        throw unauthorized();
      }

      if (session.revokedAt || !tokenMatches) {
        await this.sessions.revokeFamily(session.familyId, now);
        return null;
      }

      const user = await this.users.findById(session.userId);
      if (!user || user.status !== UserStatus.Active) {
        throw unauthorized();
      }

      const issued = await this.issueSession.issue(user, input.client, session.familyId);
      await this.sessions.markReplaced(session.id, issued.sessionId, now);
      return issued.tokens;
    });

    if (!rotated) {
      throw refreshReused();
    }

    return rotated;
  }
}
