import { Inject, Injectable } from '@nestjs/common';
import { OBJECT_STORAGE, type ObjectStorage } from '../../../shared/domain/object-storage.port.js';
import { MEDIA_ASSET_REPOSITORY, type MediaAssetRepository } from '../domain/media-asset.js';
import { mediaForbidden, mediaNotFound } from '../domain/media.errors.js';

@Injectable()
export class DeleteMediaUseCase {
  constructor(
    @Inject(MEDIA_ASSET_REPOSITORY) private readonly media: MediaAssetRepository,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(input: {
    mediaId: string;
    requesterId: string;
  }): Promise<{ id: string; deleted: true }> {
    const asset = await this.media.findById(input.mediaId);
    if (!asset) {
      throw mediaNotFound();
    }
    if (asset.ownerUserId !== input.requesterId) {
      throw mediaForbidden();
    }

    await this.storage.delete(asset.storageKey, asset.kind);
    await this.media.delete(asset.id);
    return { id: asset.id, deleted: true };
  }
}
