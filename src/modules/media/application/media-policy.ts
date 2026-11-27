import { ConfigService } from '@nestjs/config';
import { BUSINESS_CONFIG_NAMESPACE, type BusinessConfig } from '../../../config/business.config.js';
import { STORAGE_CONFIG_NAMESPACE, type StorageConfig } from '../../../config/storage.config.js';

export const MEDIA_POLICY = Symbol('MEDIA_POLICY');

export interface MediaPolicy {
  folder: string;
  maxImageBytes: number;
  maxVideoBytes: number;
  allowedImageMimeTypes: readonly string[];
  allowedVideoMimeTypes: readonly string[];
}

export function createMediaPolicy(config: ConfigService): MediaPolicy {
  const business = config.getOrThrow<BusinessConfig>(BUSINESS_CONFIG_NAMESPACE);
  const storage = config.getOrThrow<StorageConfig>(STORAGE_CONFIG_NAMESPACE);
  return {
    folder: storage.cloudinary.folder,
    maxImageBytes: business.media.maxImageBytes,
    maxVideoBytes: business.media.maxVideoBytes,
    allowedImageMimeTypes: business.media.allowedImageMimeTypes,
    allowedVideoMimeTypes: business.media.allowedVideoMimeTypes,
  };
}
