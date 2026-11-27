import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  AvailabilityStatus,
  isAvailabilityStatus,
} from '../../../common/constants/availability-status.js';
import {
  VerificationStatus,
  isVerificationStatus,
} from '../../../common/constants/verification-status.js';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import {
  decodePreferredLanguages,
  encodePreferredLanguages,
} from '../application/employee-profile.mapper.js';
import type {
  AvailabilitySlot,
  EmployeeProfile,
  EmployeeProfileRepository,
} from '../domain/employee-profile.js';
import { EmployeeProfileOrmEntity } from './employee-profile.orm-entity.js';
import { EmployeeSkillOrmEntity } from './employee-skill.orm-entity.js';
import { EmployeeZoneOrmEntity } from './employee-zone.orm-entity.js';

@Injectable()
export class TypeOrmEmployeeProfileRepository implements EmployeeProfileRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async findByUserId(userId: string): Promise<EmployeeProfile | null> {
    const row = await this.unitOfWork
      .manager()
      .findOne(EmployeeProfileOrmEntity, { where: { userId } });
    return row ? this.toProfile(row) : null;
  }

  async findById(id: string): Promise<EmployeeProfile | null> {
    const row = await this.unitOfWork
      .manager()
      .findOne(EmployeeProfileOrmEntity, { where: { id } });
    return row ? this.toProfile(row) : null;
  }

  async insert(profile: EmployeeProfile): Promise<void> {
    await this.unitOfWork.manager().insert(EmployeeProfileOrmEntity, toRow(profile));
    await this.writeSkills(profile.id, profile.skills);
    await this.writeZones(profile.id, profile.zones);
  }

  async update(profile: EmployeeProfile): Promise<void> {
    await this.unitOfWork
      .manager()
      .update(EmployeeProfileOrmEntity, { id: profile.id }, toRow(profile));
  }

  async replaceSkills(profileId: string, skills: string[]): Promise<void> {
    await this.writeSkills(profileId, skills);
  }

  async replaceZones(profileId: string, zones: string[]): Promise<void> {
    await this.writeZones(profileId, zones);
  }

  private async writeSkills(profileId: string, skills: string[]): Promise<void> {
    const manager = this.unitOfWork.manager();
    await manager.delete(EmployeeSkillOrmEntity, { profileId });
    if (skills.length === 0) {
      return;
    }
    await manager.insert(
      EmployeeSkillOrmEntity,
      skills.map((skillCode) => ({
        id: randomUUID(),
        profileId,
        skillCode,
      })),
    );
  }

  private async writeZones(profileId: string, zones: string[]): Promise<void> {
    const manager = this.unitOfWork.manager();
    await manager.delete(EmployeeZoneOrmEntity, { profileId });
    if (zones.length === 0) {
      return;
    }
    await manager.insert(
      EmployeeZoneOrmEntity,
      zones.map((zoneCode) => ({
        id: randomUUID(),
        profileId,
        zoneCode,
      })),
    );
  }

  private async toProfile(row: EmployeeProfileOrmEntity): Promise<EmployeeProfile> {
    const manager = this.unitOfWork.manager();
    const [skills, zones] = await Promise.all([
      manager.find(EmployeeSkillOrmEntity, { where: { profileId: row.id } }),
      manager.find(EmployeeZoneOrmEntity, { where: { profileId: row.id } }),
    ]);

    return {
      id: row.id,
      userId: row.userId,
      jobCategory: row.jobCategory,
      yearsOfExperience: row.yearsOfExperience,
      expectedSalaryAmount: row.expectedSalaryAmount,
      currency: row.currency,
      bio: row.bio,
      preferredLanguages: decodePreferredLanguages(row.preferredLanguages),
      availabilityStatus: parseAvailabilityStatus(row.availabilityStatus),
      availabilitySchedule: parseSchedule(row.availabilitySchedule),
      verificationStatus: parseVerificationStatus(row.verificationStatus),
      verifiedBadge: row.verifiedBadge,
      skills: skills.map((item) => item.skillCode).sort(),
      zones: zones.map((item) => item.zoneCode).sort(),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}

function toRow(profile: EmployeeProfile): EmployeeProfileOrmEntity {
  return {
    id: profile.id,
    userId: profile.userId,
    jobCategory: profile.jobCategory,
    yearsOfExperience: profile.yearsOfExperience,
    expectedSalaryAmount: profile.expectedSalaryAmount,
    currency: profile.currency,
    bio: profile.bio,
    preferredLanguages: encodePreferredLanguages(profile.preferredLanguages),
    availabilityStatus: profile.availabilityStatus,
    availabilitySchedule:
      profile.availabilitySchedule.length > 0 ? profile.availabilitySchedule : null,
    verificationStatus: profile.verificationStatus,
    verifiedBadge: profile.verifiedBadge,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

function parseAvailabilityStatus(value: string): AvailabilityStatus {
  if (!isAvailabilityStatus(value)) {
    throw new Error('Statut de disponibilité stocké inconnu');
  }
  return value;
}

function parseVerificationStatus(value: string): VerificationStatus {
  if (!isVerificationStatus(value)) {
    throw new Error('Statut de vérification stocké inconnu');
  }
  return value;
}

function parseSchedule(value: unknown): AvailabilitySlot[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const slots: AvailabilitySlot[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) {
      continue;
    }
    const record = item as Record<string, unknown>;
    const dayOfWeek = record.dayOfWeek;
    const startTime = record.startTime;
    const endTime = record.endTime;
    if (
      typeof dayOfWeek !== 'number' ||
      typeof startTime !== 'string' ||
      typeof endTime !== 'string'
    ) {
      continue;
    }
    slots.push({ dayOfWeek, startTime, endTime });
  }
  return slots;
}
