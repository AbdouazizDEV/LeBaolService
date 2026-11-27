import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import {
  EMPLOYEE_PROFILE_REPOSITORY,
  type EmployeeProfileRepository,
} from '../domain/employee-profile.js';
import { profileNotFound } from '../domain/employees.errors.js';
import {
  assertBio,
  assertExpectedSalary,
  assertJobCategory,
  assertPreferredLanguages,
  assertYearsOfExperience,
  toEmployeeProfileView,
  type EmployeeProfileView,
} from './employee-profile.mapper.js';
import { EMPLOYEES_POLICY, type EmployeesPolicy } from './employees-policy.js';

export interface UpdateEmployeeProfileCommand {
  userId: string;
  jobCategory?: string;
  yearsOfExperience?: number;
  expectedSalaryAmount?: number;
  currency?: string;
  bio?: string | null;
  preferredLanguages?: string[];
}

@Injectable()
export class UpdateEmployeeProfileUseCase {
  constructor(
    @Inject(EMPLOYEE_PROFILE_REPOSITORY) private readonly profiles: EmployeeProfileRepository,
    @Inject(EMPLOYEES_POLICY) private readonly policy: EmployeesPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(command: UpdateEmployeeProfileCommand): Promise<EmployeeProfileView> {
    const profile = await this.profiles.findByUserId(command.userId);
    if (!profile) {
      throw profileNotFound();
    }

    if (command.jobCategory !== undefined) {
      profile.jobCategory = assertJobCategory(command.jobCategory, this.policy);
    }
    if (command.yearsOfExperience !== undefined) {
      profile.yearsOfExperience = assertYearsOfExperience(command.yearsOfExperience, this.policy);
    }
    if (command.expectedSalaryAmount !== undefined) {
      profile.expectedSalaryAmount = assertExpectedSalary(command.expectedSalaryAmount);
    }
    if (command.currency !== undefined) {
      const currency = command.currency.trim().toUpperCase();
      if (currency.length !== 3) {
        profile.currency = this.policy.defaultCurrency;
      } else {
        profile.currency = currency;
      }
    }
    if (command.bio !== undefined) {
      profile.bio = assertBio(command.bio, this.policy) ?? null;
    }
    if (command.preferredLanguages !== undefined) {
      profile.preferredLanguages =
        assertPreferredLanguages(command.preferredLanguages, this.policy) ?? [];
    }

    profile.updatedAt = this.clock.now();
    await this.profiles.update(profile);
    const refreshed = await this.profiles.findByUserId(command.userId);
    return toEmployeeProfileView(refreshed ?? profile);
  }
}
