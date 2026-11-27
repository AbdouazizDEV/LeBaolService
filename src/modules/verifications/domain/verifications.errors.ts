import { ErrorCode } from '../../../common/constants/error-codes.js';
import { AppException } from '../../../shared/domain/app.exception.js';

export function documentNotFound(): AppException {
  return new AppException({
    code: ErrorCode.VERIFICATION_DOCUMENT_NOT_FOUND,
    status: 404,
    messageKey: 'verifications.documents.not_found',
  });
}

export function documentLocked(): AppException {
  return new AppException({
    code: ErrorCode.VERIFICATION_DOCUMENT_LOCKED,
    status: 409,
    messageKey: 'verifications.documents.locked',
  });
}

export function referenceNotFound(): AppException {
  return new AppException({
    code: ErrorCode.VERIFICATION_REFERENCE_NOT_FOUND,
    status: 404,
    messageKey: 'verifications.references.not_found',
  });
}

export function referenceLocked(): AppException {
  return new AppException({
    code: ErrorCode.VERIFICATION_REFERENCE_LOCKED,
    status: 409,
    messageKey: 'verifications.references.locked',
  });
}

export function caseLocked(): AppException {
  return new AppException({
    code: ErrorCode.VERIFICATION_CASE_LOCKED,
    status: 409,
    messageKey: 'verifications.case.locked',
  });
}

export function verificationIncomplete(reason: string): AppException {
  return new AppException({
    code: ErrorCode.VERIFICATION_INCOMPLETE,
    status: 422,
    messageKey: 'verifications.submit.incomplete',
    params: { reason },
    details: [{ field: 'dossier', constraints: [reason] }],
  });
}

export function verificationMediaInvalid(): AppException {
  return new AppException({
    code: ErrorCode.VERIFICATION_MEDIA_INVALID,
    status: 422,
    messageKey: 'verifications.documents.media_invalid',
    details: [{ field: 'mediaId', constraints: ['ownedImage'] }],
  });
}

export function invalidDocumentType(): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'verifications.documents.type_invalid',
    details: [{ field: 'documentType', constraints: ['enum'] }],
  });
}

export function invalidDocumentSide(): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'verifications.documents.side_invalid',
    details: [{ field: 'side', constraints: ['enum'] }],
  });
}

export function invalidContactName(): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'verifications.references.contact_name_invalid',
    details: [{ field: 'contactName', constraints: ['length'] }],
  });
}

export function invalidReferenceField(field: string): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'verifications.references.field_invalid',
    params: { field },
    details: [{ field, constraints: ['format'] }],
  });
}
