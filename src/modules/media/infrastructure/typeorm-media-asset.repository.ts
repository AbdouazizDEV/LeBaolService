import { Injectable } from '@nestjs/common';
import { isMediaKind } from '../../../common/constants/media-kind.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type { MediaAsset, MediaAssetRepository } from '../domain/media-asset.js';
import { MediaAssetOrmEntity } from './media-asset.orm-entity.js';

@Injectable()
export class TypeOrmMediaAssetRepository implements MediaAssetRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async insert(asset: MediaAsset): Promise<void> {
    await this.unitOfWork.manager().insert(MediaAssetOrmEntity, toRow(asset));
  }

  async findById(id: string): Promise<MediaAsset | null> {
    const row = await this.unitOfWork.manager().findOne(MediaAssetOrmEntity, { where: { id } });
    return row ? toAsset(row) : null;
  }

  async listByOwner(ownerUserId: string): Promise<MediaAsset[]> {
    const rows = await this.unitOfWork.manager().find(MediaAssetOrmEntity, {
      where: { ownerUserId },
      order: { createdAt: 'DESC' },
    });
    return rows.map(toAsset);
  }

  async delete(id: string): Promise<void> {
    await this.unitOfWork.manager().delete(MediaAssetOrmEntity, { id });
  }
}

function toRow(asset: MediaAsset): MediaAssetOrmEntity {
  return {
    id: asset.id,
    ownerUserId: asset.ownerUserId,
    kind: asset.kind,
    mimeType: asset.mimeType,
    sizeBytes: asset.sizeBytes,
    storageKey: asset.storageKey,
    url: asset.url,
    width: asset.width,
    height: asset.height,
    durationSeconds: asset.durationSeconds,
    createdAt: asset.createdAt,
  };
}

function toAsset(row: MediaAssetOrmEntity): MediaAsset {
  if (!isMediaKind(row.kind)) {
    throw new Error(`Type de média inconnu: ${row.kind}`);
  }

  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    kind: row.kind,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    storageKey: row.storageKey,
    url: row.url,
    width: row.width,
    height: row.height,
    durationSeconds: row.durationSeconds,
    createdAt: row.createdAt,
  };
}
