import { Inject, Injectable } from '@nestjs/common';
import {
  EMPLOYEE_PROFILE_REPOSITORY,
  type EmployeeProfileRepository,
} from '../domain/employee-profile.js';
import { profileNotFound } from '../domain/employees.errors.js';
import { toEmployeeProfileView, type EmployeeProfileView } from './employee-profile.mapper.js';

@Injectable()
export class GetMyEmployeeProfileUseCase {
  constructor(
    @Inject(EMPLOYEE_PROFILE_REPOSITORY) private readonly profiles: EmployeeProfileRepository,
  ) {}

  async execute(userId: string): Promise<EmployeeProfileView> {
    const profile = await this.profiles.findByUserId(userId);
    if (!profile) {
      throw profileNotFound();
    }
    return toEmployeeProfileView(profile);
  }
}
