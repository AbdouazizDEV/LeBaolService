import { Inject, Injectable } from '@nestjs/common';
import { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { SecretDigest } from '../../../shared/domain/secret-digest.port.js';
import { SECRET_DIGEST } from '../../../shared/domain/secret-digest.port.js';
import type { UnitOfWork } from '../../../shared/domain/unit-of-work.port.js';
import { UNIT_OF_WORK } from '../../../shared/domain/unit-of-work.port.js';
import { normalizePhone } from '../domain/auth-normalizer.js';
import {
  accountAlreadyActive,
  accountSuspended,
  otpExpired,
  otpInvalid,
  otpMaxAttempts,
} from '../domain/auth.errors.js';
import { OTP_CHALLENGE_REPOSITORY, type OtpChallengeRepository } from '../domain/otp-challenge.js';
import { USER_REPOSITORY, type UserRepository } from '../domain/user.js';
import { AUTH_POLICY, type AuthPolicy } from './auth-policy.js';

export interface VerifiedAccount {
  userId: string;
  role: string;
  status: UserStatus;
  phone: string;
}

@Injectable()
export class VerifyOtpUseCase {
  constructor(
    @Inject(AUTH_POLICY) private readonly policy: AuthPolicy,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(OTP_CHALLENGE_REPOSITORY) private readonly otps: OtpChallengeRepository,
    @Inject(SECRET_DIGEST) private readonly digest: SecretDigest,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(input: { phone: string; code: string }): Promise<VerifiedAccount> {
    const user = await this.users.findByPhone(normalizePhone(input.phone));
    if (!user) {
      throw otpInvalid();
    }

    if (user.status === UserStatus.Active) {
      throw accountAlreadyActive();
    }

    if (user.status !== UserStatus.Pending) {
      throw accountSuspended();
    }

    const challenge = await this.otps.findLatestOpen(user.id, OtpPurpose.Registration);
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

    challenge.consumedAt = now;
    user.status = UserStatus.Active;
    user.phoneVerifiedAt = now;
    user.updatedAt = now;
    await this.unitOfWork.run(async () => {
      await this.otps.update(challenge);
      await this.users.update(user);
    });

    return {
      userId: user.id,
      role: user.role,
      status: user.status,
      phone: user.phone,
    };
  }
}
