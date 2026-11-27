import type { EmployerProfile } from '../domain/employer-profile.js';
import {
  invalidHouseholdSize,
  invalidPreferredLanguage,
  notesTooLong,
} from '../domain/employers.errors.js';
import type { EmployersPolicy } from './employers-policy.js';

export interface EmployerProfileView {
  id: string;
  userId: string;
  addressLine: string | null;
  city: string;
  district: string | null;
  region: string | null;
  preferredLanguages: string[];
  notes: string | null;
  householdSize: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export function toEmployerProfileView(profile: EmployerProfile): EmployerProfileView {
  return {
    id: profile.id,
    userId: profile.userId,
    addressLine: profile.addressLine,
    city: profile.city,
    district: profile.district,
    region: profile.region,
    preferredLanguages: [...profile.preferredLanguages],
    notes: profile.notes,
    householdSize: profile.householdSize,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export function normalizeOptionalText(value: string | undefined | null): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

export function assertNotes(
  value: string | null | undefined,
  policy: EmployersPolicy,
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
  if (trimmed.length > policy.notesMaxLength) {
    throw notesTooLong(policy.notesMaxLength);
  }
  return trimmed;
}

export function assertHouseholdSize(
  value: number | null | undefined,
  policy: EmployersPolicy,
): number | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return null;
  }
  if (!Number.isInteger(value) || value < 1 || value > policy.householdSizeMax) {
    throw invalidHouseholdSize(policy.householdSizeMax);
  }
  return value;
}

export function assertPreferredLanguages(
  languages: string[] | undefined,
  policy: EmployersPolicy,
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
