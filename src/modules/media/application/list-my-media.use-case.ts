import { Inject, Injectable } from '@nestjs/common';
import { MEDIA_ASSET_REPOSITORY, type MediaAssetRepository } from '../domain/media-asset.js';
import { toView, type MediaAssetView } from './upload-media.use-case.js';

@Injectable()
export class ListMyMediaUseCase {
  constructor(@Inject(MEDIA_ASSET_REPOSITORY) private readonly media: MediaAssetRepository) {}

  async execute(ownerUserId: string): Promise<{ items: MediaAssetView[] }> {
    const rows = await this.media.listByOwner(ownerUserId);
    return { items: rows.map(toView) };
  }
}
