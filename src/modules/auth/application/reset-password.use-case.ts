import { Inject, Injectable } from '@nestjs/common';
import { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { PasswordHasher } from '../../../shared/domain/password-hasher.port.js';
import { PASSWORD_HASHER } from '../../../shared/domain/password-hasher.port.js';
import type { SecretDigest } from '../../../shared/domain/secret-digest.port.js';
import { SECRET_DIGEST } from '../../../shared/domain/secret-digest.port.js';
import type { UnitOfWork } from '../../../shared/domain/unit-of-work.port.js';
import { UNIT_OF_WORK } from '../../../shared/domain/unit-of-work.port.js';
import { normalizePhone } from '../domain/auth-normalizer.js';
import { otpExpired, otpInvalid, otpMaxAttempts, passwordReused } from '../domain/auth.errors.js';
import { OTP_CHALLENGE_REPOSITORY, type OtpChallengeRepository } from '../domain/otp-challenge.js';
import { SESSION_REPOSITORY, type SessionRepository } from '../domain/auth-session.js';
import { USER_REPOSITORY, type UserRepository } from '../domain/user.js';
import { assertPasswordLength } from './auth.mapper.js';
import { AUTH_POLICY, type AuthPolicy } from './auth-policy.js';

@Injectable()
export class ResetPasswordUseCase {
  constructor(
    @Inject(AUTH_POLICY) private readonly policy: AuthPolicy,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(OTP_CHALLENGE_REPOSITORY) private readonly otps: OtpChallengeRepository,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    @Inject(SECRET_DIGEST) private readonly digest: SecretDigest,
    @Inject(PASSWORD_HASHER) private readonly passwords: PasswordHasher,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(input: {
    phone: string;
    code: string;
    newPassword: string;
  }): Promise<{ reset: true }> {
    assertPasswordLength(input.newPassword, this.policy);
    const user = await this.users.findByPhone(normalizePhone(input.phone));
    if (!user || user.status !== UserStatus.Active) {
      throw otpInvalid();
    }

    const challenge = await this.otps.findLatestOpen(user.id, OtpPurpose.PasswordReset);
    if (!challenge) {
      throw otpInvalid();
    }

    const now = this.clock.now();
    if (challenge.expiresAt.getTime() <= now.getTime()) {
      throw otpExpired();
    }

    if (challenge.attempts >= this.policy.otpMaxAttempts) {
      throw otpMaxAttempts();
    }

    if (!this.digest.verify(input.code, challenge.codeHash)) {
      challenge.attempts += 1;
      await this.otps.update(challenge);
      if (challenge.attempts >= this.policy.otpMaxAttempts) {
        throw otpMaxAttempts();
      }
      throw otpInvalid();
    }

    if (await this.passwords.verify(input.newPassword, user.passwordHash)) {
      throw passwordReused();
    }

    challenge.consumedAt = now;
    user.passwordHash = await this.passwords.hash(input.newPassword);
    user.updatedAt = now;
    await this.unitOfWork.run(async () => {
      await this.otps.update(challenge);
      await this.users.update(user);
      await this.sessions.revokeAllForUser(user.id, now);
    });

    return { reset: true };
  }
}
