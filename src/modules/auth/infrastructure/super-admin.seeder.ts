import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserRole } from '../../../common/constants/user-role.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import { APP_CONFIG_NAMESPACE, type AppConfig } from '../../../config/app.config.js';
import { AUTH_CONFIG_NAMESPACE, type AuthConfig } from '../../../config/auth.config.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { PasswordHasher } from '../../../shared/domain/password-hasher.port.js';
import { PASSWORD_HASHER } from '../../../shared/domain/password-hasher.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import { normalizeEmail, normalizePhone } from '../domain/auth-normalizer.js';
import { phoneAlreadyRegistered } from '../domain/auth.errors.js';
import { USER_REPOSITORY, type UserRepository } from '../domain/user.js';

const SUPER_ADMIN_FIRST_NAME = 'Super';
const SUPER_ADMIN_LAST_NAME = 'Admin';

@Injectable()
export class SuperAdminSeeder {
  constructor(
    private readonly config: ConfigService,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwords: PasswordHasher,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async seed(): Promise<'created' | 'exists'> {
    const auth = this.config.getOrThrow<AuthConfig>(AUTH_CONFIG_NAMESPACE);
    const app = this.config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
    const email = normalizeEmail(auth.superAdmin.email);
    const existing = await this.users.findByEmail(email);
    if (existing) {
      return 'exists';
    }

    const phone = normalizePhone(auth.superAdmin.phone);
    const phoneOwner = await this.users.findByPhone(phone);
    if (phoneOwner) {
      throw phoneAlreadyRegistered();
    }

    const now = this.clock.now();
    await this.users.insert({
      id: this.uuids.next(),
      role: UserRole.SuperAdmin,
      status: UserStatus.Active,
      phone,
      email,
      passwordHash: await this.passwords.hash(auth.superAdmin.password),
      firstName: SUPER_ADMIN_FIRST_NAME,
      lastName: SUPER_ADMIN_LAST_NAME,
      locale: app.defaultLocale,
      photoMediaId: null,
      phoneVerifiedAt: now,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    });

    return 'created';
  }
}
