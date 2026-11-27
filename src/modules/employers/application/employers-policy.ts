import { ConfigService } from '@nestjs/config';
import { APP_CONFIG_NAMESPACE, type AppConfig } from '../../../config/app.config.js';
import { BUSINESS_CONFIG_NAMESPACE, type BusinessConfig } from '../../../config/business.config.js';

export const EMPLOYERS_POLICY = Symbol('EMPLOYERS_POLICY');

export interface EmployersPolicy {
  householdSizeMax: number;
  notesMaxLength: number;
  paginationDefaultLimit: number;
  paginationMaxLimit: number;
  supportedLocales: readonly string[];
}

export function createEmployersPolicy(config: ConfigService): EmployersPolicy {
  const business = config.getOrThrow<BusinessConfig>(BUSINESS_CONFIG_NAMESPACE);
  const app = config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
  return {
    householdSizeMax: business.employerHouseholdSizeMax,
    notesMaxLength: business.employerNotesMaxLength,
    paginationDefaultLimit: business.paginationDefaultLimit,
    paginationMaxLimit: business.paginationMaxLimit,
    supportedLocales: app.supportedLocales,
  };
}
