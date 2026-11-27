import { ErrorCode } from '../../../common/constants/error-codes.js';
import { AppException } from '../../../shared/domain/app.exception.js';

export function accountNotFound(): AppException {
  return new AppException({
    code: ErrorCode.NOT_FOUND,
    status: 404,
    messageKey: 'users.account.not_found',
  });
}

export function phoneUnchanged(): AppException {
  return new AppException({
    code: ErrorCode.PHONE_UNCHANGED,
    status: 422,
    messageKey: 'users.phone.unchanged',
  });
}

export function phoneChangeNotFound(): AppException {
  return new AppException({
    code: ErrorCode.PHONE_CHANGE_NOT_FOUND,
    status: 404,
    messageKey: 'users.phone.change_not_found',
  });
}

export function consentUnknown(type: string): AppException {
  return new AppException({
    code: ErrorCode.CONSENT_UNKNOWN,
    status: 422,
    messageKey: 'users.consents.unknown',
    params: { type },
    details: [{ field: 'consents', constraints: [type] }],
  });
}

export function deletionAlreadyRequested(): AppException {
  return new AppException({
    code: ErrorCode.DELETION_ALREADY_REQUESTED,
    status: 409,
    messageKey: 'users.deletion.already_requested',
  });
}

export function accountMarkedForDeletion(): AppException {
  return new AppException({
    code: ErrorCode.ACCOUNT_MARKED_FOR_DELETION,
    status: 403,
    messageKey: 'users.deletion.marked',
  });
}

export function photoMediaInvalid(): AppException {
  return new AppException({
    code: ErrorCode.MEDIA_INVALID,
    status: 422,
    messageKey: 'users.photo.invalid',
    details: [{ field: 'photoMediaId', constraints: ['ownedImage'] }],
  });
}
