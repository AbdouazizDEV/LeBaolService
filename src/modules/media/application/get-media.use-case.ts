import { Inject, Injectable } from '@nestjs/common';
import { MEDIA_ASSET_REPOSITORY, type MediaAssetRepository } from '../domain/media-asset.js';
import { mediaForbidden, mediaNotFound } from '../domain/media.errors.js';
import { toView, type MediaAssetView } from './upload-media.use-case.js';

@Injectable()
export class GetMediaUseCase {
  constructor(@Inject(MEDIA_ASSET_REPOSITORY) private readonly media: MediaAssetRepository) {}

  async execute(input: { mediaId: string; requesterId: string }): Promise<MediaAssetView> {
    const asset = await this.media.findById(input.mediaId);
    if (!asset) {
      throw mediaNotFound();
    }
    if (asset.ownerUserId !== input.requesterId) {
      throw mediaForbidden();
    }
    return toView(asset);
  }
}
