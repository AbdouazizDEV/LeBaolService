import { Injectable } from '@nestjs/common';
import { isConsentType } from '../../../common/constants/consent-type.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type { UserConsent, UserConsentRepository } from '../domain/user-consent.js';
import { UserConsentOrmEntity } from './user-consent.orm-entity.js';

@Injectable()
export class TypeOrmUserConsentRepository implements UserConsentRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async listByUserId(userId: string): Promise<UserConsent[]> {
    const rows = await this.unitOfWork.manager().find(UserConsentOrmEntity, { where: { userId } });
    return rows.map(toConsent);
  }

  async upsert(consent: UserConsent): Promise<void> {
    await this.unitOfWork.manager().save(UserConsentOrmEntity, toRow(consent));
  }
}

function toRow(consent: UserConsent): UserConsentOrmEntity {
  return {
    id: consent.id,
    userId: consent.userId,
    consentType: consent.consentType,
    granted: consent.granted,
    policyVersion: consent.policyVersion,
    grantedAt: consent.grantedAt,
    revokedAt: consent.revokedAt,
    updatedAt: consent.updatedAt,
  };
}

function toConsent(row: UserConsentOrmEntity): UserConsent {
  if (!isConsentType(row.consentType)) {
    throw new Error(`Consentement inconnu: ${row.consentType}`);
  }

  return {
    id: row.id,
    userId: row.userId,
    consentType: row.consentType,
    granted: row.granted,
    policyVersion: row.policyVersion,
    grantedAt: row.grantedAt,
    revokedAt: row.revokedAt,
    updatedAt: row.updatedAt,
  };
}
