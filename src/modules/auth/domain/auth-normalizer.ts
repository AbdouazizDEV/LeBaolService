import { PERSON_NAME_MAX_LENGTH } from '../../../common/constants/validation.js';
import { validationFailed } from './auth.errors.js';

export function normalizePhone(phone: string): string {
  return phone.trim();
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function assertPersonName(field: string, value: string): string {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > PERSON_NAME_MAX_LENGTH) {
    throw validationFailed(field, 'length');
  }

  return trimmed;
}
