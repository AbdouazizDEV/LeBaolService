import { DocumentSide, isDocumentSide } from '../../../common/constants/document-side.js';
import {
  VerificationDocumentType,
  isVerificationDocumentType,
} from '../../../common/constants/verification-document-type.js';
import { PERSON_NAME_MAX_LENGTH } from '../../../common/constants/validation.js';
import { normalizePhone } from '../../auth/domain/auth-normalizer.js';
import type { VerificationDocument } from '../domain/verification-document.js';
import type { VerificationReference } from '../domain/verification-reference.js';
import {
  invalidContactName,
  invalidDocumentSide,
  invalidDocumentType,
  invalidReferenceField,
} from '../domain/verifications.errors.js';
import type { VerificationsPolicy } from './verifications-policy.js';

export interface VerificationDocumentView {
  id: string;
  documentType: string;
  mediaId: string;
  side: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VerificationReferenceView {
  id: string;
  contactName: string;
  contactPhone: string;
  relationship: string | null;
  yearsWorked: number | null;
  notes: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export function toDocumentView(document: VerificationDocument): VerificationDocumentView {
  return {
    id: document.id,
    documentType: document.documentType,
    mediaId: document.mediaId,
    side: document.side,
    status: document.status,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

export function toReferenceView(reference: VerificationReference): VerificationReferenceView {
  return {
    id: reference.id,
    contactName: reference.contactName,
    contactPhone: reference.contactPhone,
    relationship: reference.relationship,
    yearsWorked: reference.yearsWorked,
    notes: reference.notes,
    status: reference.status,
    createdAt: reference.createdAt,
    updatedAt: reference.updatedAt,
  };
}

export function assertDocumentType(value: string): VerificationDocumentType {
  if (!isVerificationDocumentType(value)) {
    throw invalidDocumentType();
  }
  return value;
}

export function assertDocumentSide(value: string | null | undefined): DocumentSide | null {
  if (value === undefined || value === null) {
    return null;
  }
  if (!isDocumentSide(value)) {
    throw invalidDocumentSide();
  }
  return value;
}

export function assertContactName(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > PERSON_NAME_MAX_LENGTH) {
    throw invalidContactName();
  }
  return trimmed;
}

export function assertContactPhone(value: string): string {
  return normalizePhone(value);
}

export function assertOptionalText(
  value: string | null | undefined,
  max: number,
  field: string,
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
  if (trimmed.length > max) {
    throw invalidReferenceField(field);
  }
  return trimmed;
}

export function assertYearsWorked(
  value: number | null | undefined,
  policy: VerificationsPolicy,
): number | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return null;
  }
  if (!Number.isInteger(value) || value < 0 || value > policy.yearsWorkedMax) {
    throw invalidReferenceField('yearsWorked');
  }
  return value;
}
