import { ErrorCode } from '../../../common/constants/error-codes.js';
import { AppException } from '../../../shared/domain/app.exception.js';

export function invalidCredentials(): AppException {
  return new AppException({
    code: ErrorCode.INVALID_CREDENTIALS,
    status: 401,
    messageKey: 'auth.login.invalid_credentials',
  });
}

export function invalidAdminCredentials(): AppException {
  return new AppException({
    code: ErrorCode.INVALID_CREDENTIALS,
    status: 401,
    messageKey: 'auth.login.invalid_admin_credentials',
  });
}

export function unauthorized(): AppException {
  return new AppException({
    code: ErrorCode.UNAUTHORIZED,
    status: 401,
    messageKey: 'common.unauthorized',
  });
}

export function forbidden(): AppException {
  return new AppException({
    code: ErrorCode.FORBIDDEN,
    status: 403,
    messageKey: 'common.forbidden',
  });
}

export function accountPending(): AppException {
  return new AppException({
    code: ErrorCode.ACCOUNT_PENDING,
    status: 403,
    messageKey: 'auth.account.pending',
  });
}

export function accountSuspended(): AppException {
  return new AppException({
    code: ErrorCode.ACCOUNT_SUSPENDED,
    status: 403,
    messageKey: 'auth.account.suspended',
  });
}

export function accountAlreadyActive(): AppException {
  return new AppException({
    code: ErrorCode.ACCOUNT_ALREADY_ACTIVE,
    status: 409,
    messageKey: 'auth.account.already_active',
  });
}

export function phoneAlreadyRegistered(): AppException {
  return new AppException({
    code: ErrorCode.PHONE_ALREADY_REGISTERED,
    status: 409,
    messageKey: 'auth.register.phone_taken',
  });
}

export function emailAlreadyRegistered(): AppException {
  return new AppException({
    code: ErrorCode.EMAIL_ALREADY_REGISTERED,
    status: 409,
    messageKey: 'auth.email.taken',
  });
}

export function otpInvalid(): AppException {
  return new AppException({
    code: ErrorCode.OTP_INVALID,
    status: 401,
    messageKey: 'auth.otp.invalid',
  });
}

export function otpExpired(): AppException {
  return new AppException({
    code: ErrorCode.OTP_EXPIRED,
    status: 401,
    messageKey: 'auth.otp.expired',
  });
}

export function otpMaxAttempts(): AppException {
  return new AppException({
    code: ErrorCode.OTP_MAX_ATTEMPTS,
    status: 401,
    messageKey: 'auth.otp.max_attempts',
  });
}

export function refreshReused(): AppException {
  return new AppException({
    code: ErrorCode.REFRESH_REUSED,
    status: 401,
    messageKey: 'auth.refresh.reused',
  });
}

export function sessionNotFound(): AppException {
  return new AppException({
    code: ErrorCode.SESSION_NOT_FOUND,
    status: 404,
    messageKey: 'auth.session.not_found',
  });
}

export function passwordPolicy(min: number, max: number): AppException {
  return new AppException({
    code: ErrorCode.PASSWORD_POLICY,
    status: 422,
    messageKey: 'auth.password.policy',
    params: { min, max },
  });
}

export function passwordReused(): AppException {
  return new AppException({
    code: ErrorCode.PASSWORD_REUSED,
    status: 422,
    messageKey: 'auth.password.reused',
  });
}

export function currentPasswordInvalid(): AppException {
  return new AppException({
    code: ErrorCode.INVALID_CREDENTIALS,
    status: 401,
    messageKey: 'auth.password.current_invalid',
  });
}

export function validationFailed(field: string, constraint: string): AppException {
  return new AppException({
    code: ErrorCode.VALIDATION_FAILED,
    status: 422,
    messageKey: 'common.validation_failed',
    details: [{ field, constraints: [constraint] }],
  });
}
