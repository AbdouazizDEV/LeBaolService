import { createHash, randomUUID } from 'node:crypto';
import { MediaKind } from '../../common/constants/media-kind.js';
import type { Clock } from '../domain/clock.port.js';
import type {
  DirectUploadSignature,
  ObjectStorage,
  StoredObject,
  UploadObjectInput,
} from '../domain/object-storage.port.js';

export class MemoryObjectStorage implements ObjectStorage {
  readonly objects = new Map<string, StoredObject>();

  constructor(private readonly clock: Clock) {}

  uploadImage(input: UploadObjectInput): Promise<StoredObject> {
    return Promise.resolve(this.store(input, MediaKind.Image));
  }

  uploadVideo(input: UploadObjectInput): Promise<StoredObject> {
    return Promise.resolve(this.store(input, MediaKind.Video));
  }

  delete(key: string): Promise<void> {
    this.objects.delete(key);
    return Promise.resolve();
  }

  createUploadSignature(input: {
    folder: string;
    resourceType: MediaKind;
  }): Promise<DirectUploadSignature> {
    const timestamp = Math.floor(this.clock.now().getTime() / 1000);
    return Promise.resolve({
      cloudName: 'memory',
      apiKey: 'memory-key',
      timestamp,
      folder: input.folder,
      signature: createHash('sha256')
        .update(`${String(timestamp)}:${input.folder}`)
        .digest('hex'),
      resourceType: input.resourceType,
    });
  }

  private store(input: UploadObjectInput, resourceType: MediaKind): StoredObject {
    const key = `${input.folder}/${randomUUID()}`;
    const stored: StoredObject = {
      key,
      url: `https://memory.local/${key}`,
      bytes: input.buffer.byteLength,
      format: input.mimeType.split('/')[1] ?? null,
      width: resourceType === MediaKind.Image ? 1 : null,
      height: resourceType === MediaKind.Image ? 1 : null,
      durationSeconds: resourceType === MediaKind.Video ? 1 : null,
      resourceType,
    };
    this.objects.set(key, stored);
    return stored;
  }
}
