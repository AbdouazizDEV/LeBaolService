import { Inject, Injectable } from '@nestjs/common';
import { MediaKind } from '../../../common/constants/media-kind.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import { OBJECT_STORAGE, type ObjectStorage } from '../../../shared/domain/object-storage.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import {
  MEDIA_ASSET_REPOSITORY,
  type MediaAsset,
  type MediaAssetRepository,
} from '../domain/media-asset.js';
import { mediaInvalid, mediaMissingFile } from '../domain/media.errors.js';
import { MEDIA_POLICY, type MediaPolicy } from './media-policy.js';

export interface UploadedFileInput {
  buffer: Buffer;
  mimeType: string;
  originalName: string;
  size: number;
}

export interface MediaAssetView {
  id: string;
  kind: MediaKind;
  mimeType: string;
  sizeBytes: number;
  url: string;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
  createdAt: Date;
}

@Injectable()
export class UploadMediaUseCase {
  constructor(
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
    @Inject(MEDIA_ASSET_REPOSITORY) private readonly media: MediaAssetRepository,
    @Inject(MEDIA_POLICY) private readonly policy: MediaPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(input: {
    ownerUserId: string;
    kind: MediaKind;
    file?: UploadedFileInput;
  }): Promise<MediaAssetView> {
    const file = input.file;
    if (!file || file.size <= 0 || file.buffer.byteLength <= 0) {
      throw mediaMissingFile();
    }

    if (input.kind === MediaKind.Image) {
      this.assertImage(file);
      const stored = await this.storage.uploadImage({
        buffer: file.buffer,
        mimeType: file.mimeType,
        originalName: file.originalName,
        folder: this.policy.folder,
      });
      return this.persist(input.ownerUserId, file, stored);
    }

    this.assertVideo(file);
    const stored = await this.storage.uploadVideo({
      buffer: file.buffer,
      mimeType: file.mimeType,
      originalName: file.originalName,
      folder: this.policy.folder,
    });
    return this.persist(input.ownerUserId, file, stored);
  }

  private assertImage(file: UploadedFileInput): void {
    if (!this.policy.allowedImageMimeTypes.includes(file.mimeType)) {
      throw mediaInvalid('mime');
    }
    if (file.size > this.policy.maxImageBytes) {
      throw mediaInvalid('size');
    }
  }

  private assertVideo(file: UploadedFileInput): void {
    if (!this.policy.allowedVideoMimeTypes.includes(file.mimeType)) {
      throw mediaInvalid('mime');
    }
    if (file.size > this.policy.maxVideoBytes) {
      throw mediaInvalid('size');
    }
  }

  private async persist(
    ownerUserId: string,
    file: UploadedFileInput,
    stored: {
      key: string;
      url: string;
      bytes: number;
      width: number | null;
      height: number | null;
      durationSeconds: number | null;
      resourceType: MediaKind;
    },
  ): Promise<MediaAssetView> {
    const asset: MediaAsset = {
      id: this.uuids.next(),
      ownerUserId,
      kind: stored.resourceType,
      mimeType: file.mimeType,
      sizeBytes: stored.bytes,
      storageKey: stored.key,
      url: stored.url,
      width: stored.width,
      height: stored.height,
      durationSeconds: stored.durationSeconds,
      createdAt: this.clock.now(),
    };
    await this.media.insert(asset);
    return toView(asset);
  }
}

export function toView(asset: MediaAsset): MediaAssetView {
  return {
    id: asset.id,
    kind: asset.kind,
    mimeType: asset.mimeType,
    sizeBytes: asset.sizeBytes,
    url: asset.url,
    width: asset.width,
    height: asset.height,
    durationSeconds: asset.durationSeconds,
    createdAt: asset.createdAt,
  };
}
