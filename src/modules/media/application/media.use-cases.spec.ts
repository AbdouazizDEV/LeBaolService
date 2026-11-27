/* eslint-disable @typescript-eslint/require-await -- doubles synchrones des ports async */
import { MediaKind } from '../../../common/constants/media-kind.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import type {
  DirectUploadSignature,
  ObjectStorage,
  StoredObject,
  UploadObjectInput,
} from '../../../shared/domain/object-storage.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import type { MediaAsset, MediaAssetRepository } from '../domain/media-asset.js';
import { DeleteMediaUseCase } from './delete-media.use-case.js';
import { GetMediaUseCase } from './get-media.use-case.js';
import { ListMyMediaUseCase } from './list-my-media.use-case.js';
import type { MediaPolicy } from './media-policy.js';
import { UploadMediaUseCase } from './upload-media.use-case.js';

class FakeClock implements Clock {
  current = new Date('2026-11-27T00:00:00.000Z');
  now(): Date {
    return this.current;
  }
}

class SequenceIds implements UuidGenerator {
  private n = 0;
  next(): string {
    this.n += 1;
    return `00000000-0000-4000-8000-${String(this.n).padStart(12, '0')}`;
  }
}

class MemoryMedia implements MediaAssetRepository {
  readonly rows = new Map<string, MediaAsset>();
  async insert(asset: MediaAsset): Promise<void> {
    this.rows.set(asset.id, { ...asset });
  }
  async findById(id: string): Promise<MediaAsset | null> {
    const row = this.rows.get(id);
    return row ? { ...row } : null;
  }
  async listByOwner(ownerUserId: string): Promise<MediaAsset[]> {
    return [...this.rows.values()]
      .filter((row) => row.ownerUserId === ownerUserId)
      .map((row) => ({ ...row }));
  }
  async delete(id: string): Promise<void> {
    this.rows.delete(id);
  }
}

class FakeStorage implements ObjectStorage {
  readonly deleted: string[] = [];
  async uploadImage(input: UploadObjectInput): Promise<StoredObject> {
    return {
      key: `img/${input.originalName}`,
      url: `https://cdn.example/${input.originalName}`,
      bytes: input.buffer.byteLength,
      format: 'jpeg',
      width: 10,
      height: 10,
      durationSeconds: null,
      resourceType: MediaKind.Image,
    };
  }
  async uploadVideo(input: UploadObjectInput): Promise<StoredObject> {
    return {
      key: `vid/${input.originalName}`,
      url: `https://cdn.example/${input.originalName}`,
      bytes: input.buffer.byteLength,
      format: 'mp4',
      width: null,
      height: null,
      durationSeconds: 3,
      resourceType: MediaKind.Video,
    };
  }
  async delete(key: string): Promise<void> {
    this.deleted.push(key);
  }
  async createUploadSignature(): Promise<DirectUploadSignature> {
    return {
      cloudName: 'demo',
      apiKey: 'key',
      timestamp: 1,
      folder: 'baol-service',
      signature: 'sig',
      resourceType: MediaKind.Image,
    };
  }
}

describe('Media use-cases', () => {
  const policy: MediaPolicy = {
    folder: 'baol-service',
    maxImageBytes: 5_000_000,
    maxVideoBytes: 50_000_000,
    allowedImageMimeTypes: ['image/jpeg', 'image/png'],
    allowedVideoMimeTypes: ['video/mp4'],
  };
  const clock = new FakeClock();
  const uuids = new SequenceIds();
  const media = new MemoryMedia();
  const storage = new FakeStorage();
  const ownerId = '00000000-0000-4000-8000-000000000301';

  beforeEach(() => {
    media.rows.clear();
    storage.deleted.length = 0;
  });

  it('uploads an image and returns a public URL', async () => {
    const upload = new UploadMediaUseCase(storage, media, policy, clock, uuids);
    const result = await upload.execute({
      ownerUserId: ownerId,
      kind: MediaKind.Image,
      file: {
        buffer: Buffer.from([1, 2, 3]),
        mimeType: 'image/jpeg',
        originalName: 'photo.jpg',
        size: 3,
      },
    });
    expect(result.url).toBe('https://cdn.example/photo.jpg');
    expect(result.kind).toBe(MediaKind.Image);
  });

  it('lists, loads and deletes owned media', async () => {
    const upload = new UploadMediaUseCase(storage, media, policy, clock, uuids);
    const list = new ListMyMediaUseCase(media);
    const get = new GetMediaUseCase(media);
    const remove = new DeleteMediaUseCase(media, storage);

    const created = await upload.execute({
      ownerUserId: ownerId,
      kind: MediaKind.Image,
      file: {
        buffer: Buffer.from('abc'),
        mimeType: 'image/png',
        originalName: 'a.png',
        size: 3,
      },
    });

    expect((await list.execute(ownerId)).items).toHaveLength(1);
    expect((await get.execute({ mediaId: created.id, requesterId: ownerId })).id).toBe(created.id);
    await remove.execute({ mediaId: created.id, requesterId: ownerId });
    expect(storage.deleted).toEqual([`img/a.png`]);
    expect(media.rows.size).toBe(0);
  });
});
