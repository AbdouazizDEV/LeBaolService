import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { UserStatus } from '../../../common/constants/user-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import { IS_PUBLIC } from '../../../shared/presentation/public.decorator.js';
import { SESSION_REPOSITORY, type SessionRepository } from '../domain/auth-session.js';
import { unauthorized } from '../domain/auth.errors.js';
import { TOKEN_ISSUER, type TokenIssuer } from '../domain/token-issuer.port.js';
import { USER_REPOSITORY, type UserRepository } from '../domain/user.js';
import type { AuthenticatedUser } from './authenticated-user.js';

const BEARER_PREFIX = 'Bearer ';

interface RequestWithUser extends Request {
  user?: AuthenticatedUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(TOKEN_ISSUER) private readonly tokens: TokenIssuer,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const header = request.header('authorization');
    if (!header?.startsWith(BEARER_PREFIX)) {
      throw unauthorized();
    }

    const payload = await this.tokens.verifyAccess(header.slice(BEARER_PREFIX.length).trim());
    const user = await this.users.findById(payload.userId);
    if (!user || user.status !== UserStatus.Active) {
      throw unauthorized();
    }

    const session = await this.sessions.findById(payload.sessionId);
    const now = this.clock.now();
    if (
      !session ||
      session.userId !== user.id ||
      session.revokedAt ||
      session.expiresAt.getTime() <= now.getTime()
    ) {
      throw unauthorized();
    }

    request.user = {
      id: user.id,
      role: user.role,
      sessionId: session.id,
      locale: user.locale,
    };
    return true;
  }
}
