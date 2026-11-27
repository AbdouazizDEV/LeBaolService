import type { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import { ErrorCode } from '../../common/constants/error-codes.js';
import { MediaKind } from '../../common/constants/media-kind.js';
import { STORAGE_CONFIG_NAMESPACE, type StorageConfig } from '../../config/storage.config.js';
import { AppException } from '../domain/app.exception.js';
import type { Clock } from '../domain/clock.port.js';
import type {
  DirectUploadSignature,
  ObjectStorage,
  StoredObject,
  UploadObjectInput,
} from '../domain/object-storage.port.js';

export class CloudinaryObjectStorage implements ObjectStorage {
  constructor(
    private readonly config: ConfigService,
    private readonly clock: Clock,
  ) {
    const storage = this.config.getOrThrow<StorageConfig>(STORAGE_CONFIG_NAMESPACE);
    cloudinary.config({
      cloud_name: storage.cloudinary.cloudName,
      api_key: storage.cloudinary.apiKey,
      api_secret: storage.cloudinary.apiSecret,
      secure: true,
    });
  }

  uploadImage(input: UploadObjectInput): Promise<StoredObject> {
    return this.upload(input, MediaKind.Image);
  }

  uploadVideo(input: UploadObjectInput): Promise<StoredObject> {
    return this.upload(input, MediaKind.Video);
  }

  async delete(key: string, resourceType: MediaKind): Promise<void> {
    try {
      await cloudinary.uploader.destroy(key, { resource_type: resourceType });
    } catch {
      throw storageUnavailable();
    }
  }

  createUploadSignature(input: {
    folder: string;
    resourceType: MediaKind;
  }): Promise<DirectUploadSignature> {
    const storage = this.config.getOrThrow<StorageConfig>(STORAGE_CONFIG_NAMESPACE);
    const timestamp = Math.floor(this.clock.now().getTime() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder: input.folder },
      storage.cloudinary.apiSecret,
    );

    return Promise.resolve({
      cloudName: storage.cloudinary.cloudName,
      apiKey: storage.cloudinary.apiKey,
      timestamp,
      folder: input.folder,
      signature,
      resourceType: input.resourceType,
    });
  }

  private async upload(input: UploadObjectInput, resourceType: MediaKind): Promise<StoredObject> {
    try {
      const result = await uploadBuffer(input.buffer, {
        folder: input.folder,
        resource_type: resourceType,
        filename_override: input.originalName,
        use_filename: true,
        unique_filename: true,
        overwrite: false,
      });
      return toStoredObject(result, resourceType);
    } catch {
      throw storageUnavailable();
    }
  }
}

function uploadBuffer(
  buffer: Buffer,
  options: {
    folder: string;
    resource_type: MediaKind;
    filename_override: string;
    use_filename: boolean;
    unique_filename: boolean;
    overwrite: boolean;
  },
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) {
        reject(error instanceof Error ? error : new Error('Upload Cloudinary sans résultat'));
        return;
      }
      resolve(result);
    });
    stream.end(buffer);
  });
}

function toStoredObject(result: UploadApiResponse, resourceType: MediaKind): StoredObject {
  return {
    key: result.public_id,
    url: result.secure_url,
    bytes: result.bytes,
    format: result.format ?? null,
    width: result.width ?? null,
    height: result.height ?? null,
    durationSeconds: typeof result.duration === 'number' ? Math.round(result.duration) : null,
    resourceType,
  };
}

function storageUnavailable(): AppException {
  return new AppException({
    code: ErrorCode.STORAGE_UNAVAILABLE,
    status: 503,
    messageKey: 'media.storage.unavailable',
  });
}
