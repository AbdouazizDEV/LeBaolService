import { Inject, Injectable } from '@nestjs/common';
import { isConsentType, type ConsentType } from '../../../common/constants/consent-type.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  USER_CONSENT_REPOSITORY,
  type UserConsent,
  type UserConsentRepository,
} from '../domain/user-consent.js';
import { accountNotFound, consentUnknown } from '../domain/users.errors.js';
import { GetConsentsUseCase, type ConsentsView } from './get-consents.use-case.js';
import { USERS_POLICY, type UsersPolicy } from './users-policy.js';

@Injectable()
export class UpdateConsentsUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(USER_CONSENT_REPOSITORY) private readonly consents: UserConsentRepository,
    @Inject(USERS_POLICY) private readonly policy: UsersPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
    private readonly getConsents: GetConsentsUseCase,
  ) {}

  async execute(input: {
    userId: string;
    consents: ReadonlyArray<{ type: string; granted: boolean }>;
  }): Promise<ConsentsView> {
    const user = await this.users.findById(input.userId);
    if (!user || user.deletedAt) {
      throw accountNotFound();
    }

    const existing = await this.consents.listByUserId(input.userId);
    const byType = new Map(existing.map((row) => [row.consentType, row]));
    const now = this.clock.now();

    for (const item of input.consents) {
      if (!isConsentType(item.type)) {
        throw consentUnknown(item.type);
      }

      const type: ConsentType = item.type;
      const previous = byType.get(type);
      const next: UserConsent = {
        id: previous?.id ?? this.uuids.next(),
        userId: input.userId,
        consentType: type,
        granted: item.granted,
        policyVersion: this.policy.consentPolicyVersion,
        grantedAt: item.granted ? (previous?.grantedAt ?? now) : null,
        revokedAt: item.granted ? null : now,
        updatedAt: now,
      };
      await this.consents.upsert(next);
    }

    return this.getConsents.execute(input.userId);
  }
}
