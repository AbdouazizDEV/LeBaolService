import type { MediaKind } from '../../../common/constants/media-kind.js';

export interface MediaAsset {
  id: string;
  ownerUserId: string;
  kind: MediaKind;
  mimeType: string;
  sizeBytes: number;
  storageKey: string;
  url: string;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
  createdAt: Date;
}

export const MEDIA_ASSET_REPOSITORY = Symbol('MEDIA_ASSET_REPOSITORY');

export interface MediaAssetRepository {
  insert(asset: MediaAsset): Promise<void>;
  findById(id: string): Promise<MediaAsset | null>;
  listByOwner(ownerUserId: string): Promise<MediaAsset[]>;
  delete(id: string): Promise<void>;
}
