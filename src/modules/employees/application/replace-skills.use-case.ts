import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import {
  EMPLOYEE_PROFILE_REPOSITORY,
  type EmployeeProfileRepository,
} from '../domain/employee-profile.js';
import { profileNotFound } from '../domain/employees.errors.js';
import {
  assertSkillCodes,
  toEmployeeProfileView,
  type EmployeeProfileView,
} from './employee-profile.mapper.js';
import { EMPLOYEES_POLICY, type EmployeesPolicy } from './employees-policy.js';

@Injectable()
export class ReplaceSkillsUseCase {
  constructor(
    @Inject(EMPLOYEE_PROFILE_REPOSITORY) private readonly profiles: EmployeeProfileRepository,
    @Inject(EMPLOYEES_POLICY) private readonly policy: EmployeesPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(input: { userId: string; skills: string[] }): Promise<EmployeeProfileView> {
    const profile = await this.profiles.findByUserId(input.userId);
    if (!profile) {
      throw profileNotFound();
    }

    const skills = assertSkillCodes(input.skills, this.policy);
    await this.profiles.replaceSkills(profile.id, skills);
    profile.skills = skills;
    profile.updatedAt = this.clock.now();
    await this.profiles.update(profile);

    const refreshed = await this.profiles.findByUserId(input.userId);
    return toEmployeeProfileView(refreshed ?? profile);
  }
}
