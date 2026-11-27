import { Injectable } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type { Zone, ZoneRepository } from '../domain/zone.js';
import { ZoneOrmEntity } from './zone.orm-entity.js';

@Injectable()
export class TypeOrmZoneRepository implements ZoneRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async listActive(parentId?: string | null): Promise<Zone[]> {
    const where =
      parentId === undefined
        ? { deletedAt: IsNull() }
        : parentId === null
          ? { deletedAt: IsNull(), parentId: IsNull() }
          : { deletedAt: IsNull(), parentId };

    const rows = await this.unitOfWork.manager().find(ZoneOrmEntity, {
      where,
      order: { label: 'ASC' },
    });
    return rows.map(toDomain);
  }

  async findActiveById(id: string): Promise<Zone | null> {
    const row = await this.unitOfWork.manager().findOne(ZoneOrmEntity, {
      where: { id, deletedAt: IsNull() },
    });
    return row ? toDomain(row) : null;
  }

  async findActiveByCode(code: string): Promise<Zone | null> {
    const row = await this.unitOfWork.manager().findOne(ZoneOrmEntity, {
      where: { code, deletedAt: IsNull() },
    });
    return row ? toDomain(row) : null;
  }

  async countActiveChildren(parentId: string): Promise<number> {
    return this.unitOfWork.manager().count(ZoneOrmEntity, {
      where: { parentId, deletedAt: IsNull() },
    });
  }

  async insert(zone: Zone): Promise<void> {
    await this.unitOfWork.manager().insert(ZoneOrmEntity, toRow(zone));
  }

  async update(zone: Zone): Promise<void> {
    await this.unitOfWork.manager().update(ZoneOrmEntity, { id: zone.id }, toRow(zone));
  }
}

function toRow(zone: Zone): ZoneOrmEntity {
  return {
    id: zone.id,
    parentId: zone.parentId,
    code: zone.code,
    label: zone.label,
    deletedAt: zone.deletedAt,
    createdAt: zone.createdAt,
    updatedAt: zone.updatedAt,
  };
}

function toDomain(row: ZoneOrmEntity): Zone {
  return {
    id: row.id,
    parentId: row.parentId,
    code: row.code,
    label: row.label,
    deletedAt: row.deletedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
