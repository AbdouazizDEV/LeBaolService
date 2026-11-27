import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import { ZONE_REPOSITORY, type ZoneRepository } from '../domain/zone.js';
import {
  catalogCodeTaken,
  catalogInUse,
  catalogNotFound,
  catalogParentInvalid,
} from '../domain/catalogs.errors.js';
import {
  assertCatalogCode,
  assertCatalogLabel,
  toZoneView,
  type ZoneView,
} from './catalog.mapper.js';
import { CATALOGS_POLICY, type CatalogsPolicy } from './catalogs-policy.js';

@Injectable()
export class ListZonesUseCase {
  constructor(@Inject(ZONE_REPOSITORY) private readonly zones: ZoneRepository) {}

  execute(parentId?: string | null): Promise<ZoneView[]> {
    return this.zones.listActive(parentId).then((rows) => rows.map(toZoneView));
  }
}

@Injectable()
export class GetZoneUseCase {
  constructor(@Inject(ZONE_REPOSITORY) private readonly zones: ZoneRepository) {}

  async execute(id: string): Promise<ZoneView> {
    const zone = await this.zones.findActiveById(id);
    if (!zone) {
      throw catalogNotFound('zone');
    }
    return toZoneView(zone);
  }
}

@Injectable()
export class CreateZoneUseCase {
  constructor(
    @Inject(ZONE_REPOSITORY) private readonly zones: ZoneRepository,
    @Inject(CATALOGS_POLICY) private readonly policy: CatalogsPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(input: {
    code: string;
    label: string;
    parentId?: string | null;
  }): Promise<ZoneView> {
    const parentId = input.parentId ?? null;
    if (parentId) {
      const parent = await this.zones.findActiveById(parentId);
      if (!parent) {
        throw catalogParentInvalid();
      }
    }

    const code = assertCatalogCode(input.code, 'code', this.policy);
    const existing = await this.zones.findActiveByCode(code);
    if (existing) {
      throw catalogCodeTaken('code');
    }

    const now = this.clock.now();
    const zone = {
      id: this.uuids.next(),
      parentId,
      code,
      label: assertCatalogLabel(input.label, 'label', this.policy),
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    await this.zones.insert(zone);
    return toZoneView(zone);
  }
}

@Injectable()
export class UpdateZoneUseCase {
  constructor(
    @Inject(ZONE_REPOSITORY) private readonly zones: ZoneRepository,
    @Inject(CATALOGS_POLICY) private readonly policy: CatalogsPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(input: {
    id: string;
    code?: string;
    label?: string;
    parentId?: string | null;
  }): Promise<ZoneView> {
    const zone = await this.zones.findActiveById(input.id);
    if (!zone) {
      throw catalogNotFound('zone');
    }

    if (input.parentId !== undefined) {
      if (input.parentId === zone.id) {
        throw catalogParentInvalid();
      }
      if (input.parentId) {
        const parent = await this.zones.findActiveById(input.parentId);
        if (!parent) {
          throw catalogParentInvalid();
        }
      }
      zone.parentId = input.parentId;
    }
    if (input.code !== undefined) {
      const code = assertCatalogCode(input.code, 'code', this.policy);
      const conflict = await this.zones.findActiveByCode(code);
      if (conflict && conflict.id !== zone.id) {
        throw catalogCodeTaken('code');
      }
      zone.code = code;
    }
    if (input.label !== undefined) {
      zone.label = assertCatalogLabel(input.label, 'label', this.policy);
    }

    zone.updatedAt = this.clock.now();
    await this.zones.update(zone);
    return toZoneView(zone);
  }
}

@Injectable()
export class DeleteZoneUseCase {
  constructor(
    @Inject(ZONE_REPOSITORY) private readonly zones: ZoneRepository,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(id: string): Promise<{ id: string; deleted: true }> {
    const zone = await this.zones.findActiveById(id);
    if (!zone) {
      throw catalogNotFound('zone');
    }
    const children = await this.zones.countActiveChildren(id);
    if (children > 0) {
      throw catalogInUse('zone');
    }
    zone.deletedAt = this.clock.now();
    zone.updatedAt = zone.deletedAt;
    await this.zones.update(zone);
    return { id, deleted: true };
  }
}
