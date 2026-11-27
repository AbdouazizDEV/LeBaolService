import { ConfigService } from '@nestjs/config';
import { BUSINESS_CONFIG_NAMESPACE, type BusinessConfig } from '../../../config/business.config.js';

export const VERIFICATIONS_POLICY = Symbol('VERIFICATIONS_POLICY');

export interface VerificationsPolicy {
  minIdentityDocuments: number;
  minReferences: number;
  referenceNotesMaxLength: number;
  relationshipMaxLength: number;
  yearsWorkedMax: number;
}

export function createVerificationsPolicy(config: ConfigService): VerificationsPolicy {
  const business = config.getOrThrow<BusinessConfig>(BUSINESS_CONFIG_NAMESPACE);
  return {
    minIdentityDocuments: business.verificationMinIdentityDocuments,
    minReferences: business.verificationMinReferences,
    referenceNotesMaxLength: business.verificationReferenceNotesMaxLength,
    relationshipMaxLength: business.verificationRelationshipMaxLength,
    yearsWorkedMax: business.verificationYearsWorkedMax,
  };
}
