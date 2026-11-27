import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import {
  EMPLOYER_PROFILE_REPOSITORY,
  type EmployerProfileRepository,
} from '../domain/employer-profile.js';
import { profileNotFound } from '../domain/employers.errors.js';
import {
  assertHouseholdSize,
  assertNotes,
  assertPreferredLanguages,
  normalizeOptionalText,
  toEmployerProfileView,
  type EmployerProfileView,
} from './employer-profile.mapper.js';
import { EMPLOYERS_POLICY, type EmployersPolicy } from './employers-policy.js';

export interface UpdateEmployerProfileCommand {
  userId: string;
  city?: string;
  addressLine?: string | null;
  district?: string | null;
  region?: string | null;
  preferredLanguages?: string[];
  notes?: string | null;
  householdSize?: number | null;
}

@Injectable()
export class UpdateEmployerProfileUseCase {
  constructor(
    @Inject(EMPLOYER_PROFILE_REPOSITORY) private readonly profiles: EmployerProfileRepository,
    @Inject(EMPLOYERS_POLICY) private readonly policy: EmployersPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(command: UpdateEmployerProfileCommand): Promise<EmployerProfileView> {
    const profile = await this.profiles.findByUserId(command.userId);
    if (!profile) {
      throw profileNotFound();
    }

    if (command.city !== undefined) {
      profile.city = command.city.trim();
    }
    if (command.addressLine !== undefined) {
      profile.addressLine = normalizeOptionalText(command.addressLine) ?? null;
    }
    if (command.district !== undefined) {
      profile.district = normalizeOptionalText(command.district) ?? null;
    }
    if (command.region !== undefined) {
      profile.region = normalizeOptionalText(command.region) ?? null;
    }
    if (command.preferredLanguages !== undefined) {
      profile.preferredLanguages =
        assertPreferredLanguages(command.preferredLanguages, this.policy) ?? [];
    }
    if (command.notes !== undefined) {
      profile.notes = assertNotes(command.notes, this.policy) ?? null;
    }
    if (command.householdSize !== undefined) {
      profile.householdSize = assertHouseholdSize(command.householdSize, this.policy) ?? null;
    }

    profile.updatedAt = this.clock.now();
    await this.profiles.update(profile);
    return toEmployerProfileView(profile);
  }
}
