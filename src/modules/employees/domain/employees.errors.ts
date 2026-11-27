import { ErrorCode } from '../../../common/constants/error-codes.js';
import { AppException } from '../../../shared/domain/app.exception.js';

export function profileAlreadyExists(): AppException {
  return new AppException({
    code: ErrorCode.PROFILE_ALREADY_EXISTS,
    status: 409,
    messageKey: 'employees.profile.already_exists',
  });
}

export function profileNotFound(): AppException {
  return new AppException({
    code: ErrorCode.PROFILE_NOT_FOUND,
    status: 404,
    messageKey: 'employees.profile.not_found',
  });
}

export function employeeNotFound(): AppException {
  return new AppException({
    code: ErrorCode.EMPLOYEE_NOT_FOUND,
    status: 404,
    messageKey: 'employees.public.not_found',
  });
}

export function invalidJobCategory(): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employees.profile.job_category_invalid',
    details: [{ field: 'jobCategory', constraints: ['format'] }],
  });
}

export function invalidYearsOfExperience(max: number): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employees.profile.years_invalid',
    params: { max },
    details: [{ field: 'yearsOfExperience', constraints: ['range'] }],
  });
}

export function invalidExpectedSalary(): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employees.profile.salary_invalid',
    details: [{ field: 'expectedSalaryAmount', constraints: ['positiveInt'] }],
  });
}

export function bioTooLong(max: number): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employees.profile.bio_too_long',
    params: { max },
    details: [{ field: 'bio', constraints: ['maxLength'] }],
  });
}

export function invalidPreferredLanguage(locale: string): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employees.profile.language_invalid',
    params: { locale },
    details: [{ field: 'preferredLanguages', constraints: [locale] }],
  });
}

export function invalidAvailabilityStatus(): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employees.availability.status_invalid',
    details: [{ field: 'status', constraints: ['enum'] }],
  });
}

export function invalidAvailabilitySchedule(): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employees.availability.schedule_invalid',
    details: [{ field: 'schedule', constraints: ['format'] }],
  });
}

export function invalidSkills(reason: string): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employees.skills.invalid',
    params: { reason },
    details: [{ field: 'skills', constraints: [reason] }],
  });
}

export function invalidZones(reason: string): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'employees.zones.invalid',
    params: { reason },
    details: [{ field: 'zones', constraints: [reason] }],
  });
}
