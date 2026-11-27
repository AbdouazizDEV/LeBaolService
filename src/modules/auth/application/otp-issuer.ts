import { Inject, Injectable } from '@nestjs/common';
import type { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { SecretDigest } from '../../../shared/domain/secret-digest.port.js';
import { SECRET_DIGEST } from '../../../shared/domain/secret-digest.port.js';
import type { SmsSender } from '../../../shared/domain/sms-sender.port.js';
import { SMS_SENDER } from '../../../shared/domain/sms-sender.port.js';
import { addSeconds, durationMinutes } from '../../../shared/domain/time.js';
import type { Translator } from '../../../shared/i18n/translator.port.js';
import { TRANSLATOR } from '../../../shared/i18n/translator.port.js';
import type { UnitOfWork } from '../../../shared/domain/unit-of-work.port.js';
import { UNIT_OF_WORK } from '../../../shared/domain/unit-of-work.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import type { OtpChallenge, OtpChallengeRepository } from '../domain/otp-challenge.js';
import { OTP_CHALLENGE_REPOSITORY } from '../domain/otp-challenge.js';
import type { OtpCodeGenerator } from '../domain/otp-code-generator.port.js';
import { OTP_CODE_GENERATOR } from '../domain/otp-code-generator.port.js';
import type { User } from '../domain/user.js';
import type { AuthPolicy } from './auth-policy.js';
import { AUTH_POLICY } from './auth-policy.js';

export interface PreparedOtp {
  challenge: OtpChallenge;
  code: string;
  expiresAt: Date;
}

@Injectable()
export class OtpIssuer {
  constructor(
    @Inject(AUTH_POLICY) private readonly policy: AuthPolicy,
    @Inject(OTP_CODE_GENERATOR) private readonly codes: OtpCodeGenerator,
    @Inject(SECRET_DIGEST) private readonly digest: SecretDigest,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(OTP_CHALLENGE_REPOSITORY) private readonly otps: OtpChallengeRepository,
    @Inject(SMS_SENDER) private readonly sms: SmsSender,
    @Inject(TRANSLATOR) private readonly translator: Translator,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  prepare(userId: string, purpose: OtpPurpose): PreparedOtp {
    const now = this.clock.now();
    const expiresAt = addSeconds(now, this.policy.otpTtlSeconds);
    const code = this.codes.generate(this.policy.otpCodeLength);
    return {
      code,
      expiresAt,
      challenge: {
        id: this.uuids.next(),
        userId,
        purpose,
        codeHash: this.digest.hash(code),
        expiresAt,
        attempts: 0,
        consumedAt: null,
        createdAt: now,
      },
    };
  }

  async deliver(user: User, code: string): Promise<void> {
    await this.deliverToPhone(user.phone, user.locale, code);
  }

  async deliverToPhone(phone: string, locale: string, code: string): Promise<void> {
    await this.sms.send({
      to: phone,
      body: this.translator.translate('auth.sms.otp', locale, {
        appName: this.policy.appName,
        code,
        minutes: durationMinutes(this.policy.otpTtlSeconds),
      }),
    });
  }

  async replaceOpen(user: User, purpose: OtpPurpose): Promise<Date> {
    return this.replaceOpenToPhone(user, purpose, user.phone);
  }

  async replaceOpenToPhone(
    user: User,
    purpose: OtpPurpose,
    destinationPhone: string,
  ): Promise<Date> {
    const prepared = this.prepare(user.id, purpose);
    const now = this.clock.now();
    await this.unitOfWork.run(async () => {
      await this.otps.consumeOpen(user.id, purpose, now);
      await this.otps.insert(prepared.challenge);
    });
    await this.deliverToPhone(destinationPhone, user.locale, prepared.code);
    return prepared.expiresAt;
  }
}
