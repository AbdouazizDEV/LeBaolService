import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import {
  EMPLOYEE_PROFILE_REPOSITORY,
  type AvailabilitySlot,
  type EmployeeProfileRepository,
} from '../domain/employee-profile.js';
import { profileNotFound } from '../domain/employees.errors.js';
import {
  assertAvailabilitySchedule,
  assertAvailabilityStatus,
  toEmployeeProfileView,
  type EmployeeProfileView,
} from './employee-profile.mapper.js';
import { EMPLOYEES_POLICY, type EmployeesPolicy } from './employees-policy.js';

export interface UpdateAvailabilityCommand {
  userId: string;
  status: string;
  schedule?: AvailabilitySlot[];
}

@Injectable()
export class UpdateAvailabilityUseCase {
  constructor(
    @Inject(EMPLOYEE_PROFILE_REPOSITORY) private readonly profiles: EmployeeProfileRepository,
    @Inject(EMPLOYEES_POLICY) private readonly policy: EmployeesPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(command: UpdateAvailabilityCommand): Promise<EmployeeProfileView> {
    const profile = await this.profiles.findByUserId(command.userId);
    if (!profile) {
      throw profileNotFound();
    }

    profile.availabilityStatus = assertAvailabilityStatus(command.status);
    if (command.schedule !== undefined) {
      profile.availabilitySchedule =
        assertAvailabilitySchedule(command.schedule, this.policy) ?? [];
    }
    profile.updatedAt = this.clock.now();
    await this.profiles.update(profile);

    const refreshed = await this.profiles.findByUserId(command.userId);
    return toEmployeeProfileView(refreshed ?? profile);
  }
}
