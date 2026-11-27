import { Inject, Injectable } from '@nestjs/common';
import { VerificationStatus } from '../../../common/constants/verification-status.js';
import {
  EMPLOYEE_PROFILE_REPOSITORY,
  type EmployeeProfileRepository,
} from '../domain/employee-profile.js';
import { isProfileComplete } from './employee-profile.mapper.js';

export interface EmployeeDashboardView {
  profileComplete: boolean;
  verificationStatus: string;
  verifiedBadge: boolean;
  proposals: {
    pending: number;
    accepted: number;
    rejected: number;
  };
  missions: {
    active: number;
    completed: number;
  };
  ratings: {
    average: number | null;
    count: number;
  };
}

@Injectable()
export class GetEmployeeDashboardUseCase {
  constructor(
    @Inject(EMPLOYEE_PROFILE_REPOSITORY) private readonly profiles: EmployeeProfileRepository,
  ) {}

  async execute(userId: string): Promise<EmployeeDashboardView> {
    const profile = await this.profiles.findByUserId(userId);

    return {
      profileComplete: profile ? isProfileComplete(profile) : false,
      verificationStatus: profile?.verificationStatus ?? VerificationStatus.Pending,
      verifiedBadge: profile?.verifiedBadge ?? false,
      proposals: {
        pending: 0,
        accepted: 0,
        rejected: 0,
      },
      missions: {
        active: 0,
        completed: 0,
      },
      ratings: {
        average: null,
        count: 0,
      },
    };
  }
}
