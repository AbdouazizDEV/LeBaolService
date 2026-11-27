import { ErrorCode } from '../../../common/constants/error-codes.js';
import { AppException } from '../../../shared/domain/app.exception.js';

export function catalogNotFound(resource: string): AppException {
  return new AppException({
    code: ErrorCode.CATALOG_NOT_FOUND,
    status: 404,
    messageKey: 'catalogs.not_found',
    params: { resource },
  });
}

export function catalogCodeTaken(field: string): AppException {
  return new AppException({
    code: ErrorCode.CATALOG_CODE_TAKEN,
    status: 409,
    messageKey: 'catalogs.code_taken',
    details: [{ field, constraints: ['unique'] }],
  });
}

export function catalogParentInvalid(): AppException {
  return new AppException({
    code: ErrorCode.CATALOG_PARENT_INVALID,
    status: 422,
    messageKey: 'catalogs.parent_invalid',
    details: [{ field: 'parentId', constraints: ['exists'] }],
  });
}

export function catalogInUse(resource: string): AppException {
  return new AppException({
    code: ErrorCode.CATALOG_IN_USE,
    status: 409,
    messageKey: 'catalogs.in_use',
    params: { resource },
  });
}

export function catalogCodeInvalid(field: string): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'catalogs.code_invalid',
    details: [{ field, constraints: ['format'] }],
  });
}

export function catalogLabelInvalid(field: string): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'catalogs.label_invalid',
    details: [{ field, constraints: ['format'] }],
  });
}

export function catalogDescriptionTooLong(max: number): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'catalogs.description_too_long',
    params: { max },
    details: [{ field: 'description', constraints: ['maxLength'] }],
  });
}
