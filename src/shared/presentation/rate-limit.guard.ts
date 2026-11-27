import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ErrorCode } from '../../common/constants/error-codes.js';
import { SECURITY_CONFIG_NAMESPACE, type SecurityConfig } from '../../config/security.config.js';
import { AUTH_RATE_LIMIT } from '../../modules/auth/presentation/auth-rate-limit.js';
import { AppException } from '../domain/app.exception.js';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly config: ConfigService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const security = this.config.getOrThrow<SecurityConfig>(SECURITY_CONFIG_NAMESPACE);
    const authLimited =
      this.reflector.getAllAndOverride<boolean>(AUTH_RATE_LIMIT, [
        context.getHandler(),
        context.getClass(),
      ]) === true;
    const limit = authLimited ? security.throttleAuthLimit : security.throttleLimit;
    const ttlMs = authLimited ? security.throttleAuthTtlMs : security.throttleTtlMs;
    const key = `${authLimited ? 'auth' : 'api'}:${request.ip ?? request.socket.remoteAddress ?? 'unknown'}:${request.method}:${request.path}`;
    const now = Date.now();
    const recent = (this.hits.get(key) ?? []).filter((at) => now - at < ttlMs);

    if (recent.length >= limit) {
      throw new AppException({
        code: ErrorCode.RATE_LIMITED,
        status: 429,
        messageKey: 'common.rate_limited',
      });
    }

    recent.push(now);
    this.hits.set(key, recent);
    return true;
  }
}
