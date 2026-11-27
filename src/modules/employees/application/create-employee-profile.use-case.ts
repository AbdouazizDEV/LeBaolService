import { Inject, Injectable } from '@nestjs/common';
import { AvailabilityStatus } from '../../../common/constants/availability-status.js';
import { VerificationStatus } from '../../../common/constants/verification-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import {
  EMPLOYEE_PROFILE_REPOSITORY,
  type EmployeeProfileRepository,
} from '../domain/employee-profile.js';
import { profileAlreadyExists } from '../domain/employees.errors.js';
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

export interface CreateEmployeeProfileCommand {
  userId: string;
  jobCategory: string;
  yearsOfExperience: number;
  expectedSalaryAmount: number;
  currency?: string;
  bio?: string;
  preferredLanguages?: string[];
}

@Injectable()
export class CreateEmployeeProfileUseCase {
  constructor(
    @Inject(EMPLOYEE_PROFILE_REPOSITORY) private readonly profiles: EmployeeProfileRepository,
    @Inject(EMPLOYEES_POLICY) private readonly policy: EmployeesPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(command: CreateEmployeeProfileCommand): Promise<EmployeeProfileView> {
    const existing = await this.profiles.findByUserId(command.userId);
    if (existing) {
      throw profileAlreadyExists();
    }

    const now = this.clock.now();
    const currency = (command.currency?.trim().toUpperCase() || this.policy.defaultCurrency).slice(
      0,
      3,
    );
    const profile = {
      id: this.uuids.next(),
      userId: command.userId,
      jobCategory: assertJobCategory(command.jobCategory, this.policy),
      yearsOfExperience: assertYearsOfExperience(command.yearsOfExperience, this.policy),
      expectedSalaryAmount: assertExpectedSalary(command.expectedSalaryAmount),
      currency,
      bio: assertBio(command.bio, this.policy) ?? null,
      preferredLanguages: assertPreferredLanguages(command.preferredLanguages, this.policy) ?? [],
      availabilityStatus: AvailabilityStatus.Available,
      availabilitySchedule: [],
      verificationStatus: VerificationStatus.Pending,
      verifiedBadge: false,
      skills: [],
      zones: [],
      createdAt: now,
      updatedAt: now,
    };

    await this.profiles.insert(profile);
    return toEmployeeProfileView(profile);
  }
}
