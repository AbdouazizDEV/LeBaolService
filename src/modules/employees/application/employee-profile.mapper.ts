import {
  AvailabilityStatus,
  isAvailabilityStatus,
} from '../../../common/constants/availability-status.js';
import {
  JOB_CATEGORY_CODE_PATTERN,
  SKILL_CODE_PATTERN,
  TIME_HH_MM_PATTERN,
  WEEKDAY_MAX,
  WEEKDAY_MIN,
  ZONE_CODE_PATTERN,
} from '../../../common/constants/validation.js';
import type { AvailabilitySlot, EmployeeProfile } from '../domain/employee-profile.js';
import {
  bioTooLong,
  invalidAvailabilitySchedule,
  invalidAvailabilityStatus,
  invalidExpectedSalary,
  invalidJobCategory,
  invalidPreferredLanguage,
  invalidSkills,
  invalidYearsOfExperience,
  invalidZones,
} from '../domain/employees.errors.js';
import type { EmployeesPolicy } from './employees-policy.js';

export interface EmployeeProfileView {
  id: string;
  userId: string;
  jobCategory: string;
  yearsOfExperience: number;
  expectedSalaryAmount: number;
  currency: string;
  bio: string | null;
  preferredLanguages: string[];
  availabilityStatus: AvailabilityStatus;
  availabilitySchedule: AvailabilitySlot[];
  verificationStatus: string;
  verifiedBadge: boolean;
  skills: string[];
  zones: string[];
  createdAt: Date;
  updatedAt: Date;
}

export function toEmployeeProfileView(profile: EmployeeProfile): EmployeeProfileView {
  return {
    id: profile.id,
    userId: profile.userId,
    jobCategory: profile.jobCategory,
    yearsOfExperience: profile.yearsOfExperience,
    expectedSalaryAmount: profile.expectedSalaryAmount,
    currency: profile.currency,
    bio: profile.bio,
    preferredLanguages: [...profile.preferredLanguages],
    availabilityStatus: profile.availabilityStatus,
    availabilitySchedule: profile.availabilitySchedule.map((slot) => ({ ...slot })),
    verificationStatus: profile.verificationStatus,
    verifiedBadge: profile.verifiedBadge,
    skills: [...profile.skills],
    zones: [...profile.zones],
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export function assertJobCategory(value: string, policy: EmployeesPolicy): string {
  const trimmed = value.trim().toLowerCase();
  if (
    trimmed.length === 0 ||
    trimmed.length > policy.jobCategoryMaxLength ||
    !JOB_CATEGORY_CODE_PATTERN.test(trimmed)
  ) {
    throw invalidJobCategory();
  }
  return trimmed;
}

export function assertYearsOfExperience(value: number, policy: EmployeesPolicy): number {
  if (!Number.isInteger(value) || value < 0 || value > policy.yearsExperienceMax) {
    throw invalidYearsOfExperience(policy.yearsExperienceMax);
  }
  return value;
}

export function assertExpectedSalary(value: number): number {
  if (!Number.isInteger(value) || value <= 0) {
    throw invalidExpectedSalary();
  }
  return value;
}

export function assertBio(
  value: string | null | undefined,
  policy: EmployeesPolicy,
): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (trimmed.length > policy.bioMaxLength) {
    throw bioTooLong(policy.bioMaxLength);
  }
  return trimmed;
}

export function assertPreferredLanguages(
  languages: string[] | undefined,
  policy: EmployeesPolicy,
): string[] | undefined {
  if (languages === undefined) {
    return undefined;
  }
  const unique = [...new Set(languages.map((item) => item.trim()).filter(Boolean))];
  for (const locale of unique) {
    if (!policy.supportedLocales.includes(locale)) {
      throw invalidPreferredLanguage(locale);
    }
  }
  return unique;
}

export function assertAvailabilityStatus(value: string): AvailabilityStatus {
  if (!isAvailabilityStatus(value)) {
    throw invalidAvailabilityStatus();
  }
  return value;
}

export function assertAvailabilitySchedule(
  schedule: AvailabilitySlot[] | undefined,
  policy: EmployeesPolicy,
): AvailabilitySlot[] | undefined {
  if (schedule === undefined) {
    return undefined;
  }
  if (schedule.length > policy.scheduleSlotsMax) {
    throw invalidAvailabilitySchedule();
  }
  const normalized: AvailabilitySlot[] = [];
  for (const slot of schedule) {
    if (
      !Number.isInteger(slot.dayOfWeek) ||
      slot.dayOfWeek < WEEKDAY_MIN ||
      slot.dayOfWeek > WEEKDAY_MAX ||
      !TIME_HH_MM_PATTERN.test(slot.startTime) ||
      !TIME_HH_MM_PATTERN.test(slot.endTime) ||
      slot.startTime >= slot.endTime
    ) {
      throw invalidAvailabilitySchedule();
    }
    normalized.push({
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime,
    });
  }
  return normalized;
}

export function assertSkillCodes(skills: string[], policy: EmployeesPolicy): string[] {
  if (skills.length > policy.skillsMaxCount) {
    throw invalidSkills('maxCount');
  }
  const unique = [...new Set(skills.map((item) => item.trim().toLowerCase()).filter(Boolean))];
  if (unique.length !== skills.length) {
    throw invalidSkills('unique');
  }
  for (const code of unique) {
    if (code.length > policy.skillCodeMaxLength || !SKILL_CODE_PATTERN.test(code)) {
      throw invalidSkills('format');
    }
  }
  return unique.sort();
}

export function assertZoneCodes(zones: string[], policy: EmployeesPolicy): string[] {
  if (zones.length > policy.zonesMaxCount) {
    throw invalidZones('maxCount');
  }
  const unique = [...new Set(zones.map((item) => item.trim().toLowerCase()).filter(Boolean))];
  if (unique.length !== zones.length) {
    throw invalidZones('unique');
  }
  for (const code of unique) {
    if (code.length > policy.zoneCodeMaxLength || !ZONE_CODE_PATTERN.test(code)) {
      throw invalidZones('format');
    }
  }
  return unique.sort();
}

export function encodePreferredLanguages(languages: string[]): string | null {
  return languages.length === 0 ? null : languages.join(',');
}

export function decodePreferredLanguages(value: string | null): string[] {
  if (!value) {
    return [];
  }
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function isProfileComplete(profile: EmployeeProfile): boolean {
  return (
    profile.skills.length > 0 &&
    profile.zones.length > 0 &&
    profile.jobCategory.length > 0 &&
    profile.expectedSalaryAmount > 0
  );
}
