import type { ConsentType } from '../../../common/constants/consent-type.js';

export interface UserConsent {
  id: string;
  userId: string;
  consentType: ConsentType;
  granted: boolean;
  policyVersion: string;
  grantedAt: Date | null;
  revokedAt: Date | null;
  updatedAt: Date;
}

export const USER_CONSENT_REPOSITORY = Symbol('USER_CONSENT_REPOSITORY');

export interface UserConsentRepository {
  listByUserId(userId: string): Promise<UserConsent[]>;
  upsert(consent: UserConsent): Promise<void>;
}
