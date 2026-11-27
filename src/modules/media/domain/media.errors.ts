import { ErrorCode } from '../../../common/constants/error-codes.js';
import { AppException } from '../../../shared/domain/app.exception.js';

export function mediaNotFound(): AppException {
  return new AppException({
    code: ErrorCode.MEDIA_NOT_FOUND,
    status: 404,
    messageKey: 'media.not_found',
  });
}

export function mediaForbidden(): AppException {
  return new AppException({
    code: ErrorCode.MEDIA_FORBIDDEN,
    status: 403,
    messageKey: 'media.forbidden',
  });
}

export function mediaInvalid(reason: string): AppException {
  return new AppException({
    code: ErrorCode.MEDIA_INVALID,
    status: 422,
    messageKey: 'media.invalid',
    params: { reason },
  });
}

export function mediaMissingFile(): AppException {
  return new AppException({
    code: ErrorCode.MEDIA_INVALID,
    status: 422,
    messageKey: 'media.file_required',
  });
}
