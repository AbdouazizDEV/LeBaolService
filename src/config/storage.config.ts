import type { Environment } from './env.schema.js';
import type { StorageProvider } from './provider-keys.js';

export const STORAGE_CONFIG_NAMESPACE = 'storage';

export interface StorageConfig {
  provider: StorageProvider;
  cloudinary: {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
    folder: string;
  };
}

export function mapStorageConfig(env: Environment): StorageConfig {
  return {
    provider: env.STORAGE_PROVIDER,
    cloudinary: {
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
      apiSecret: env.CLOUDINARY_API_SECRET,
      folder: env.CLOUDINARY_FOLDER,
    },
  };
}
