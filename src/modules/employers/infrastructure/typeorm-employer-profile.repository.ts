import { Injectable } from '@nestjs/common';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import {
  decodePreferredLanguages,
  encodePreferredLanguages,
} from '../application/employer-profile.mapper.js';
import type { EmployerProfile, EmployerProfileRepository } from '../domain/employer-profile.js';
import { EmployerProfileOrmEntity } from './employer-profile.orm-entity.js';

@Injectable()
export class TypeOrmEmployerProfileRepository implements EmployerProfileRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async findByUserId(userId: string): Promise<EmployerProfile | null> {
    const row = await this.unitOfWork
      .manager()
      .findOne(EmployerProfileOrmEntity, { where: { userId } });
    return row ? toProfile(row) : null;
  }

  async insert(profile: EmployerProfile): Promise<void> {
    await this.unitOfWork.manager().insert(EmployerProfileOrmEntity, toRow(profile));
  }

  async update(profile: EmployerProfile): Promise<void> {
    await this.unitOfWork
      .manager()
      .update(EmployerProfileOrmEntity, { id: profile.id }, toRow(profile));
  }
}

function toRow(profile: EmployerProfile): EmployerProfileOrmEntity {
  return {
    id: profile.id,
    userId: profile.userId,
    addressLine: profile.addressLine,
    city: profile.city,
    district: profile.district,
    region: profile.region,
    preferredLanguages: encodePreferredLanguages(profile.preferredLanguages),
    notes: profile.notes,
    householdSize: profile.householdSize,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

function toProfile(row: EmployerProfileOrmEntity): EmployerProfile {
  return {
    id: row.id,
    userId: row.userId,
    addressLine: row.addressLine,
    city: row.city,
    district: row.district,
    region: row.region,
    preferredLanguages: decodePreferredLanguages(row.preferredLanguages),
    notes: row.notes,
    householdSize: row.householdSize,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
