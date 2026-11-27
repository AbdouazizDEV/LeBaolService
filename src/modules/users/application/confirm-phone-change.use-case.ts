import { Inject, Injectable } from '@nestjs/common';
import { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import { PhoneChangeStatus } from '../../../common/constants/phone-change-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { SecretDigest } from '../../../shared/domain/secret-digest.port.js';
import { SECRET_DIGEST } from '../../../shared/domain/secret-digest.port.js';
import type { UnitOfWork } from '../../../shared/domain/unit-of-work.port.js';
import { UNIT_OF_WORK } from '../../../shared/domain/unit-of-work.port.js';
import { AUTH_POLICY, type AuthPolicy } from '../../auth/application/auth-policy.js';
import type { PublicUser } from '../../auth/application/auth.mapper.js';
import { normalizePhone } from '../../auth/domain/auth-normalizer.js';
import {
  otpExpired,
  otpInvalid,
  otpMaxAttempts,
  phoneAlreadyRegistered,
} from '../../auth/domain/auth.errors.js';
import { SESSION_REPOSITORY, type SessionRepository } from '../../auth/domain/auth-session.js';
import {
  OTP_CHALLENGE_REPOSITORY,
  type OtpChallengeRepository,
} from '../../auth/domain/otp-challenge.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  MEDIA_ASSET_REPOSITORY,
  type MediaAssetRepository,
} from '../../media/domain/media-asset.js';
import {
  PHONE_CHANGE_REQUEST_REPOSITORY,
  type PhoneChangeRequestRepository,
} from '../domain/phone-change-request.js';
import { accountNotFound, phoneChangeNotFound } from '../domain/users.errors.js';
import { toAccountProfile } from './account-profile.mapper.js';

@Injectable()
export class ConfirmPhoneChangeUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PHONE_CHANGE_REQUEST_REPOSITORY)
    private readonly phoneChanges: PhoneChangeRequestRepository,
    @Inject(OTP_CHALLENGE_REPOSITORY) private readonly otps: OtpChallengeRepository,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    @Inject(MEDIA_ASSET_REPOSITORY) private readonly media: MediaAssetRepository,
    @Inject(AUTH_POLICY) private readonly authPolicy: AuthPolicy,
    @Inject(SECRET_DIGEST) private readonly digest: SecretDigest,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(input: { userId: string; newPhone: string; code: string }): Promise<PublicUser> {
    const user = await this.users.findById(input.userId);
    if (!user || user.deletedAt) {
      throw accountNotFound();
    }

    const newPhone = normalizePhone(input.newPhone);
    const request = await this.phoneChanges.findLatestPending(user.id, newPhone);
    if (!request) {
      throw phoneChangeNotFound();
    }

    const now = this.clock.now();
    if (request.expiresAt.getTime() <= now.getTime()) {
      throw otpExpired();
    }

    const challenge = await this.otps.findLatestOpen(user.id, OtpPurpose.PhoneChange);
    if (!challenge) {
      throw otpInvalid();
    }

    if (challenge.expiresAt.getTime() <= now.getTime()) {
      throw otpExpired();
    }

    if (challenge.attempts >= this.authPolicy.otpMaxAttempts) {
      throw otpMaxAttempts();
    }

    if (!this.digest.verify(input.code, challenge.codeHash)) {
      challenge.attempts += 1;
      await this.otps.update(challenge);
      if (challenge.attempts >= this.authPolicy.otpMaxAttempts) {
        throw otpMaxAttempts();
      }
      throw otpInvalid();
    }

    const taken = await this.users.findByPhone(newPhone);
    if (taken && taken.id !== user.id) {
      throw phoneAlreadyRegistered();
    }

    challenge.consumedAt = now;
    request.status = PhoneChangeStatus.Confirmed;
    request.confirmedAt = now;
    user.phone = newPhone;
    user.phoneVerifiedAt = now;
    user.updatedAt = now;

    await this.unitOfWork.run(async () => {
      await this.otps.update(challenge);
      await this.phoneChanges.update(request);
      await this.users.update(user);
      await this.sessions.revokeAllForUser(user.id, now);
    });

    return toAccountProfile(user, this.media);
  }
}
