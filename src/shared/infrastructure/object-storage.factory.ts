import type { ConfigService } from '@nestjs/config';
import type { StorageProvider } from '../../config/provider-keys.js';
import type { Clock } from '../domain/clock.port.js';
import type { ObjectStorage } from '../domain/object-storage.port.js';
import { CloudinaryObjectStorage } from './cloudinary-object-storage.adapter.js';
import { MemoryObjectStorage } from './memory-object-storage.adapter.js';
import { UnavailableObjectStorage } from './unavailable-object-storage.adapter.js';

export function createObjectStorage(
  provider: StorageProvider,
  config: ConfigService,
  clock: Clock,
): ObjectStorage {
  if (provider === 'cloudinary') {
    return new CloudinaryObjectStorage(config, clock);
  }

  if (provider === 'memory') {
    return new MemoryObjectStorage(clock);
  }

  return new UnavailableObjectStorage(provider);
}
