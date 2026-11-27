import { Inject, Injectable } from '@nestjs/common';
import { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import { PhoneChangeStatus } from '../../../common/constants/phone-change-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import { addSeconds } from '../../../shared/domain/time.js';
import type { UnitOfWork } from '../../../shared/domain/unit-of-work.port.js';
import { UNIT_OF_WORK } from '../../../shared/domain/unit-of-work.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import { AUTH_POLICY, type AuthPolicy } from '../../auth/application/auth-policy.js';
import { OtpIssuer } from '../../auth/application/otp-issuer.js';
import { normalizePhone } from '../../auth/domain/auth-normalizer.js';
import { phoneAlreadyRegistered } from '../../auth/domain/auth.errors.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  PHONE_CHANGE_REQUEST_REPOSITORY,
  type PhoneChangeRequestRepository,
} from '../domain/phone-change-request.js';
import { accountNotFound, phoneUnchanged } from '../domain/users.errors.js';

@Injectable()
export class RequestPhoneChangeUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PHONE_CHANGE_REQUEST_REPOSITORY)
    private readonly phoneChanges: PhoneChangeRequestRepository,
    @Inject(AUTH_POLICY) private readonly authPolicy: AuthPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
    private readonly otpIssuer: OtpIssuer,
  ) {}

  async execute(input: {
    userId: string;
    newPhone: string;
  }): Promise<{ accepted: true; expiresAt: Date }> {
    const user = await this.users.findById(input.userId);
    if (!user || user.deletedAt) {
      throw accountNotFound();
    }

    const newPhone = normalizePhone(input.newPhone);
    if (newPhone === user.phone) {
      throw phoneUnchanged();
    }

    const taken = await this.users.findByPhone(newPhone);
    if (taken && taken.id !== user.id) {
      throw phoneAlreadyRegistered();
    }

    const now = this.clock.now();
    const expiresAt = addSeconds(now, this.authPolicy.otpTtlSeconds);
    const request = {
      id: this.uuids.next(),
      userId: user.id,
      newPhone,
      status: PhoneChangeStatus.Pending,
      expiresAt,
      confirmedAt: null,
      createdAt: now,
    };

    await this.unitOfWork.run(async () => {
      await this.phoneChanges.cancelPendingForUser(user.id, now);
      await this.phoneChanges.insert(request);
    });
    const otpExpiresAt = await this.otpIssuer.replaceOpenToPhone(
      user,
      OtpPurpose.PhoneChange,
      newPhone,
    );

    return { accepted: true, expiresAt: otpExpiresAt };
  }
}
