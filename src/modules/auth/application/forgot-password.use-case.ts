import { Inject, Injectable } from '@nestjs/common';
import { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import { normalizePhone } from '../domain/auth-normalizer.js';
import { USER_REPOSITORY, type UserRepository } from '../domain/user.js';
import { OtpIssuer } from './otp-issuer.js';

@Injectable()
export class ForgotPasswordUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    private readonly otpIssuer: OtpIssuer,
  ) {}

  async execute(input: { phone: string }): Promise<{ accepted: true }> {
    const user = await this.users.findByPhone(normalizePhone(input.phone));
    if (user?.status === UserStatus.Active) {
      await this.otpIssuer.replaceOpen(user, OtpPurpose.PasswordReset);
    }

    return { accepted: true };
  }
}
