import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import {
  EMPLOYER_PROFILE_REPOSITORY,
  type EmployerProfileRepository,
} from '../domain/employer-profile.js';
import { profileAlreadyExists } from '../domain/employers.errors.js';
import {
  assertHouseholdSize,
  assertNotes,
  assertPreferredLanguages,
  normalizeOptionalText,
  toEmployerProfileView,
  type EmployerProfileView,
} from './employer-profile.mapper.js';
import { EMPLOYERS_POLICY, type EmployersPolicy } from './employers-policy.js';

export interface CreateEmployerProfileCommand {
  userId: string;
  city: string;
  addressLine?: string;
  district?: string;
  region?: string;
  preferredLanguages?: string[];
  notes?: string;
  householdSize?: number;
}

@Injectable()
export class CreateEmployerProfileUseCase {
  constructor(
    @Inject(EMPLOYER_PROFILE_REPOSITORY) private readonly profiles: EmployerProfileRepository,
    @Inject(EMPLOYERS_POLICY) private readonly policy: EmployersPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(command: CreateEmployerProfileCommand): Promise<EmployerProfileView> {
    const existing = await this.profiles.findByUserId(command.userId);
    if (existing) {
      throw profileAlreadyExists();
    }

    const city = command.city.trim();
    const now = this.clock.now();
    const profile = {
      id: this.uuids.next(),
      userId: command.userId,
      city,
      addressLine: normalizeOptionalText(command.addressLine) ?? null,
      district: normalizeOptionalText(command.district) ?? null,
      region: normalizeOptionalText(command.region) ?? null,
      preferredLanguages: assertPreferredLanguages(command.preferredLanguages, this.policy) ?? [],
      notes: assertNotes(command.notes, this.policy) ?? null,
      householdSize: assertHouseholdSize(command.householdSize, this.policy) ?? null,
      createdAt: now,
      updatedAt: now,
    };

    await this.profiles.insert(profile);
    return toEmployerProfileView(profile);
  }
}
