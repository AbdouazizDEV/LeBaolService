import { Inject, Injectable } from '@nestjs/common';
import {
  BEARER_SCHEME,
  SESSION_IP_MAX_LENGTH,
  SESSION_USER_AGENT_MAX_LENGTH,
} from '../../../common/constants/validation.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { SecretDigest } from '../../../shared/domain/secret-digest.port.js';
import { SECRET_DIGEST } from '../../../shared/domain/secret-digest.port.js';
import { addSeconds } from '../../../shared/domain/time.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import type { SessionRepository } from '../domain/auth-session.js';
import { SESSION_REPOSITORY } from '../domain/auth-session.js';
import type { TokenIssuer } from '../domain/token-issuer.port.js';
import { TOKEN_ISSUER } from '../domain/token-issuer.port.js';
import type { User } from '../domain/user.js';
import type { AuthPolicy } from './auth-policy.js';
import { AUTH_POLICY } from './auth-policy.js';
import type { AuthTokens } from './auth.mapper.js';
import { toPublicUser } from './auth.mapper.js';
import type { ClientContext } from './client-context.js';

export interface IssuedSession {
  sessionId: string;
  tokens: AuthTokens;
}

@Injectable()
export class IssueSession {
  constructor(
    @Inject(AUTH_POLICY) private readonly policy: AuthPolicy,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(TOKEN_ISSUER) private readonly tokens: TokenIssuer,
    @Inject(SECRET_DIGEST) private readonly digest: SecretDigest,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
  ) {}

  async issue(user: User, client: ClientContext, familyId?: string): Promise<IssuedSession> {
    const now = this.clock.now();
    const sessionId = this.uuids.next();
    const family = familyId ?? this.uuids.next();
    const refreshToken = await this.tokens.signRefresh({
      userId: user.id,
      sessionId,
      familyId: family,
    });
    const accessToken = await this.tokens.signAccess({ userId: user.id, sessionId });
    const expiresAt = addSeconds(now, this.policy.refreshTtlSeconds);

    await this.sessions.insert({
      id: sessionId,
      userId: user.id,
      familyId: family,
      refreshTokenHash: this.digest.hash(refreshToken),
      expiresAt,
      revokedAt: null,
      replacedBySessionId: null,
      userAgent: clip(client.userAgent, SESSION_USER_AGENT_MAX_LENGTH),
      ipAddress: clip(client.ipAddress, SESSION_IP_MAX_LENGTH),
      createdAt: now,
      lastUsedAt: now,
    });

    return {
      sessionId,
      tokens: {
        tokenType: BEARER_SCHEME,
        accessToken,
        refreshToken,
        accessTokenExpiresIn: this.policy.accessTtlSeconds,
        refreshTokenExpiresAt: expiresAt,
        user: toPublicUser(user),
      },
    };
  }
}

function clip(value: string | null, maxLength: number): string | null {
  if (value === null) {
    return null;
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }

  return trimmed.slice(0, maxLength);
}
