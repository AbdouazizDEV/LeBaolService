import { Inject, Injectable } from '@nestjs/common';
import { CONSENT_TYPES, type ConsentType } from '../../../common/constants/consent-type.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import { USER_CONSENT_REPOSITORY, type UserConsentRepository } from '../domain/user-consent.js';
import { accountNotFound } from '../domain/users.errors.js';
import { USERS_POLICY, type UsersPolicy } from './users-policy.js';

export interface ConsentItemView {
  type: ConsentType;
  granted: boolean;
  policyVersion: string;
  updatedAt: Date | null;
}

export interface ConsentsView {
  policyVersion: string;
  items: ConsentItemView[];
}

@Injectable()
export class GetConsentsUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(USER_CONSENT_REPOSITORY) private readonly consents: UserConsentRepository,
    @Inject(USERS_POLICY) private readonly policy: UsersPolicy,
  ) {}

  async execute(userId: string): Promise<ConsentsView> {
    const user = await this.users.findById(userId);
    if (!user || user.deletedAt) {
      throw accountNotFound();
    }

    const rows = await this.consents.listByUserId(userId);
    const byType = new Map(rows.map((row) => [row.consentType, row]));
    const items = CONSENT_TYPES.map((type) => {
      const row = byType.get(type);
      return {
        type,
        granted: row?.granted ?? false,
        policyVersion: row?.policyVersion ?? this.policy.consentPolicyVersion,
        updatedAt: row?.updatedAt ?? null,
      };
    });

    return {
      policyVersion: this.policy.consentPolicyVersion,
      items,
    };
  }
}
