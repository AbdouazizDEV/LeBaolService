import { Inject, Injectable } from '@nestjs/common';
import type { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import { OtpPurpose as OtpPurposes } from '../../../common/constants/otp-purpose.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import { normalizePhone } from '../domain/auth-normalizer.js';
import { accountAlreadyActive, accountSuspended } from '../domain/auth.errors.js';
import { USER_REPOSITORY, type UserRepository } from '../domain/user.js';
import { OtpIssuer } from './otp-issuer.js';

@Injectable()
export class ResendOtpUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    private readonly otpIssuer: OtpIssuer,
  ) {}

  async execute(input: { phone: string; purpose: OtpPurpose }): Promise<{ accepted: true }> {
    const user = await this.users.findByPhone(normalizePhone(input.phone));
    if (!user) {
      return { accepted: true };
    }

    if (input.purpose === OtpPurposes.Registration) {
      if (user.status === UserStatus.Active) {
        throw accountAlreadyActive();
      }
      if (user.status !== UserStatus.Pending) {
        throw accountSuspended();
      }
      await this.otpIssuer.replaceOpen(user, input.purpose);
      return { accepted: true };
    }

    if (user.status !== UserStatus.Active) {
      return { accepted: true };
    }

    await this.otpIssuer.replaceOpen(user, input.purpose);
    return { accepted: true };
  }
}
