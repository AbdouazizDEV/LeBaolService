import { ConfigService } from '@nestjs/config';
import { APP_CONFIG_NAMESPACE, type AppConfig } from '../../../config/app.config.js';
import { BUSINESS_CONFIG_NAMESPACE, type BusinessConfig } from '../../../config/business.config.js';

export const EMPLOYEES_POLICY = Symbol('EMPLOYEES_POLICY');

export interface EmployeesPolicy {
  defaultCurrency: string;
  bioMaxLength: number;
  yearsExperienceMax: number;
  jobCategoryMaxLength: number;
  skillCodeMaxLength: number;
  zoneCodeMaxLength: number;
  skillsMaxCount: number;
  zonesMaxCount: number;
  scheduleSlotsMax: number;
  paginationDefaultLimit: number;
  paginationMaxLimit: number;
  supportedLocales: readonly string[];
}

export function createEmployeesPolicy(config: ConfigService): EmployeesPolicy {
  const business = config.getOrThrow<BusinessConfig>(BUSINESS_CONFIG_NAMESPACE);
  const app = config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
  return {
    defaultCurrency: app.defaultCurrency,
    bioMaxLength: business.employeeBioMaxLength,
    yearsExperienceMax: business.employeeYearsExperienceMax,
    jobCategoryMaxLength: business.employeeJobCategoryMaxLength,
    skillCodeMaxLength: business.employeeSkillCodeMaxLength,
    zoneCodeMaxLength: business.employeeZoneCodeMaxLength,
    skillsMaxCount: business.employeeSkillsMaxCount,
    zonesMaxCount: business.employeeZonesMaxCount,
    scheduleSlotsMax: business.employeeScheduleSlotsMax,
    paginationDefaultLimit: business.paginationDefaultLimit,
    paginationMaxLimit: business.paginationMaxLimit,
    supportedLocales: app.supportedLocales,
  };
}
