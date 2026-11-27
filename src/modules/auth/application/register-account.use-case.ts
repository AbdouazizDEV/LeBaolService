import { Inject, Injectable } from '@nestjs/common';
import { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import { UserRole } from '../../../common/constants/user-role.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import type { UnitOfWork } from '../../../shared/domain/unit-of-work.port.js';
import { UNIT_OF_WORK } from '../../../shared/domain/unit-of-work.port.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { PasswordHasher } from '../../../shared/domain/password-hasher.port.js';
import { PASSWORD_HASHER } from '../../../shared/domain/password-hasher.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import { OTP_CHALLENGE_REPOSITORY, type OtpChallengeRepository } from '../domain/otp-challenge.js';
import { assertPersonName, normalizePhone } from '../domain/auth-normalizer.js';
import { forbidden } from '../domain/auth.errors.js';
import { USER_REPOSITORY, type UserRepository } from '../domain/user.js';
import { assertPasswordLength, resolveAccountLocale } from './auth.mapper.js';
import { AUTH_POLICY, type AuthPolicy } from './auth-policy.js';
import { OtpIssuer } from './otp-issuer.js';

export interface RegisterAccountCommand {
  role: UserRole;
  phone: string;
  password: string;
  firstName: string;
  lastName: string;
  locale?: string;
}

export interface RegisteredAccount {
  userId: string;
  role: UserRole;
  status: UserStatus;
  phone: string;
  otpExpiresAt: Date;
}

@Injectable()
export class RegisterAccountUseCase {
  constructor(
    @Inject(AUTH_POLICY) private readonly policy: AuthPolicy,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(OTP_CHALLENGE_REPOSITORY) private readonly otps: OtpChallengeRepository,
    @Inject(PASSWORD_HASHER) private readonly passwords: PasswordHasher,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
    private readonly otpIssuer: OtpIssuer,
  ) {}

  async execute(command: RegisterAccountCommand): Promise<RegisteredAccount> {
    if (command.role !== UserRole.Employer && command.role !== UserRole.Employee) {
      throw forbidden();
    }

    const phone = normalizePhone(command.phone);
    const firstName = assertPersonName('firstName', command.firstName);
    const lastName = assertPersonName('lastName', command.lastName);
    assertPasswordLength(command.password, this.policy);
    const locale = resolveAccountLocale(command.locale, this.policy);
    const now = this.clock.now();
    const user = {
      id: this.uuids.next(),
      role: command.role,
      status: UserStatus.Pending,
      phone,
      email: null,
      passwordHash: await this.passwords.hash(command.password),
      firstName,
      lastName,
      locale,
      photoMediaId: null,
      phoneVerifiedAt: null,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    const prepared = this.otpIssuer.prepare(user.id, OtpPurpose.Registration);

    await this.unitOfWork.run(async () => {
      await this.users.insert(user);
      await this.otps.insert(prepared.challenge);
    });
    await this.otpIssuer.deliver(user, prepared.code);

    return {
      userId: user.id,
      role: user.role,
      status: user.status,
      phone: user.phone,
      otpExpiresAt: prepared.expiresAt,
    };
  }
}
