import { randomBytes } from 'node:crypto';
import { Injectable, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { argon2id, hash, verify, type HashOptions } from 'argon2';
import { AUTH_CONFIG_NAMESPACE, type AuthConfig } from '../../config/auth.config.js';
import type { PasswordHasher } from '../domain/password-hasher.port.js';

@Injectable()
export class Argon2PasswordHasher implements PasswordHasher, OnModuleInit {
  private dummyHash = '';

  constructor(private readonly config: ConfigService) {}

  async onModuleInit(): Promise<void> {
    this.dummyHash = await hash(randomBytes(32).toString('hex'), this.options());
  }

  async hash(password: string): Promise<string> {
    return hash(password, this.options());
  }

  async verify(password: string, passwordHash: string | undefined): Promise<boolean> {
    const hashToCheck = passwordHash ?? this.dummyHash;
    if (hashToCheck.length === 0) {
      return false;
    }

    try {
      const matches = await verify(hashToCheck, password);
      return passwordHash !== undefined && matches;
    } catch {
      return false;
    }
  }

  private options(): HashOptions {
    const auth = this.config.getOrThrow<AuthConfig>(AUTH_CONFIG_NAMESPACE);
    return {
      type: argon2id,
      memoryCost: auth.argon2.memoryCost,
      timeCost: auth.argon2.timeCost,
      parallelism: auth.argon2.parallelism,
    };
  }
}
