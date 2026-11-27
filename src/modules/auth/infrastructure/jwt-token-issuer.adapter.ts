import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { AUTH_CONFIG_NAMESPACE, type AuthConfig } from '../../../config/auth.config.js';
import { AppException } from '../../../shared/domain/app.exception.js';
import { unauthorized } from '../domain/auth.errors.js';
import type {
  AccessTokenPayload,
  RefreshTokenPayload,
  TokenIssuer,
} from '../domain/token-issuer.port.js';

const ACCESS_TYPE = 'access';
const REFRESH_TYPE = 'refresh';

@Injectable()
export class JwtTokenIssuer implements TokenIssuer {
  private readonly auth: AuthConfig;

  constructor(config: ConfigService) {
    this.auth = config.getOrThrow<AuthConfig>(AUTH_CONFIG_NAMESPACE);
  }

  signAccess(payload: AccessTokenPayload): Promise<string> {
    return Promise.resolve(
      this.sign(
        { sid: payload.sessionId, typ: ACCESS_TYPE },
        this.auth.jwt.accessSecret,
        this.auth.jwt.accessTtlSeconds,
        payload.userId,
      ),
    );
  }

  signRefresh(payload: RefreshTokenPayload): Promise<string> {
    return Promise.resolve(
      this.sign(
        { sid: payload.sessionId, fam: payload.familyId, typ: REFRESH_TYPE },
        this.auth.jwt.refreshSecret,
        this.auth.jwt.refreshTtlSeconds,
        payload.userId,
      ),
    );
  }

  verifyAccess(token: string): Promise<AccessTokenPayload> {
    const decoded = this.read(token, this.auth.jwt.accessSecret);
    const sessionId = claim(decoded, 'sid');
    if (claim(decoded, 'typ') !== ACCESS_TYPE || typeof decoded.sub !== 'string' || !sessionId) {
      throw unauthorized();
    }

    return Promise.resolve({ userId: decoded.sub, sessionId });
  }

  verifyRefresh(token: string): Promise<RefreshTokenPayload> {
    const decoded = this.read(token, this.auth.jwt.refreshSecret);
    const sessionId = claim(decoded, 'sid');
    const familyId = claim(decoded, 'fam');
    if (
      claim(decoded, 'typ') !== REFRESH_TYPE ||
      typeof decoded.sub !== 'string' ||
      !sessionId ||
      !familyId
    ) {
      throw unauthorized();
    }

    return Promise.resolve({ userId: decoded.sub, sessionId, familyId });
  }

  private sign(
    claims: Record<string, string>,
    secret: string,
    expiresIn: number,
    subject: string,
  ): string {
    const options: SignOptions = {
      algorithm: 'HS256',
      expiresIn,
      issuer: this.auth.jwt.issuer,
      audience: this.auth.jwt.audience,
      subject,
    };
    return jwt.sign(claims, secret, options);
  }

  private read(token: string, secret: string): JwtPayload {
    try {
      const decoded = jwt.verify(token, secret, {
        algorithms: ['HS256'],
        issuer: this.auth.jwt.issuer,
        audience: this.auth.jwt.audience,
      });
      if (typeof decoded === 'string') {
        throw unauthorized();
      }

      return decoded;
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }

      throw unauthorized();
    }
  }
}

function claim(payload: JwtPayload, key: string): string | undefined {
  const bag = payload as unknown as Record<string, unknown>;
  const value = bag[key];
  return typeof value === 'string' ? value : undefined;
}
