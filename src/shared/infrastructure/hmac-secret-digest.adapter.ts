import { createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AUTH_CONFIG_NAMESPACE, type AuthConfig } from '../../config/auth.config.js';
import type { SecretDigest } from '../domain/secret-digest.port.js';

@Injectable()
export class HmacSecretDigest implements SecretDigest {
  private readonly pepper: string;

  constructor(config: ConfigService) {
    this.pepper = config.getOrThrow<AuthConfig>(AUTH_CONFIG_NAMESPACE).tokenPepper;
  }

  hash(value: string): string {
    return createHmac('sha256', this.pepper).update(value).digest('hex');
  }

  verify(value: string, digest: string): boolean {
    const actual = Buffer.from(this.hash(value), 'utf8');
    const expected = Buffer.from(digest, 'utf8');
    if (actual.length !== expected.length) {
      return false;
    }

    return timingSafeEqual(actual, expected);
  }
}
