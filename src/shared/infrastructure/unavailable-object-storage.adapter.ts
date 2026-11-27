import type { StorageProvider } from '../../config/provider-keys.js';
import { ErrorCode } from '../../common/constants/error-codes.js';
import { AppException } from '../domain/app.exception.js';
import type {
  DirectUploadSignature,
  ObjectStorage,
  StoredObject,
} from '../domain/object-storage.port.js';

export class UnavailableObjectStorage implements ObjectStorage {
  constructor(private readonly provider: StorageProvider) {}

  uploadImage(): Promise<StoredObject> {
    return Promise.reject(this.error());
  }

  uploadVideo(): Promise<StoredObject> {
    return Promise.reject(this.error());
  }

  delete(): Promise<void> {
    return Promise.reject(this.error());
  }

  createUploadSignature(): Promise<DirectUploadSignature> {
    return Promise.reject(this.error());
  }

  private error(): AppException {
    return new AppException({
      code: ErrorCode.STORAGE_UNAVAILABLE,
      status: 503,
      messageKey: 'media.storage.unavailable',
      params: { provider: this.provider },
    });
  }
}
