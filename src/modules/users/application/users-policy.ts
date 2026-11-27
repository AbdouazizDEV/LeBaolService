import { ConfigService } from '@nestjs/config';
import { DataExportFormat } from '../../../common/constants/data-export-format.js';
import { APP_CONFIG_NAMESPACE, type AppConfig } from '../../../config/app.config.js';
import { BUSINESS_CONFIG_NAMESPACE, type BusinessConfig } from '../../../config/business.config.js';

export const USERS_POLICY = Symbol('USERS_POLICY');

export interface UsersPolicy {
  accountDeletionGraceDays: number;
  dataExportRetentionDays: number;
  consentPolicyVersion: string;
  dataExportFormat: DataExportFormat;
  defaultLocale: string;
  supportedLocales: readonly string[];
}

export function createUsersPolicy(config: ConfigService): UsersPolicy {
  const business = config.getOrThrow<BusinessConfig>(BUSINESS_CONFIG_NAMESPACE);
  const app = config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
  return {
    accountDeletionGraceDays: business.accountDeletionGraceDays,
    dataExportRetentionDays: business.dataExportRetentionDays,
    consentPolicyVersion: business.consentPolicyVersion,
    dataExportFormat: DataExportFormat.Json,
    defaultLocale: app.defaultLocale,
    supportedLocales: app.supportedLocales,
  };
}
