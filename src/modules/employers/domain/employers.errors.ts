import { ErrorCode } from '../../../common/constants/error-codes.js';
import { AppException } from '../../../shared/domain/app.exception.js';

export function profileAlreadyExists(): AppException {
  return new AppException({
    code: ErrorCode.PROFILE_ALREADY_EXISTS,
    status: 409,
    messageKey: 'employers.profile.already_exists',
  });
}

export function profileNotFound(): AppException {
  return new AppException({
    code: ErrorCode.PROFILE_NOT_FOUND,
    status: 404,
    messageKey: 'employers.profile.not_found',
  });
}

export function favoriteAlreadyExists(): AppException {
  return new AppException({
    code: ErrorCode.FAVORITE_ALREADY_EXISTS,
    status: 409,
    messageKey: 'employers.favorites.already_exists',
  });
}

export function favoriteNotFound(): AppException {
  return new AppException({
    code: ErrorCode.FAVORITE_NOT_FOUND,
    status: 404,
    messageKey: 'employers.favorites.not_found',
  });
}

export function employeeNotFound(): AppException {
  return new AppException({
    code: ErrorCode.EMPLOYEE_NOT_FOUND,
    status: 404,
    messageKey: 'employers.favorites.employee_not_found',
  });
}

export function employerNotFound(): AppException {
  return new AppException({
    code: ErrorCode.EMPLOYER_NOT_FOUND,
    status: 404,
    messageKey: 'employers.admin.not_found',
  });
}

export function invalidHouseholdSize(max: number): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employers.profile.household_size_invalid',
    params: { max },
    details: [{ field: 'householdSize', constraints: ['range'] }],
  });
}

export function invalidPreferredLanguage(locale: string): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employers.profile.language_invalid',
    params: { locale },
    details: [{ field: 'preferredLanguages', constraints: [locale] }],
  });
}

export function notesTooLong(max: number): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employers.profile.notes_too_long',
    params: { max },
    details: [{ field: 'notes', constraints: ['maxLength'] }],
  });
}
