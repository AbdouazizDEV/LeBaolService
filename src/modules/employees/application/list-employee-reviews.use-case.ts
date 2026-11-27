import { Inject, Injectable } from '@nestjs/common';
import { UserRole } from '../../../common/constants/user-role.js';
import { VerificationStatus } from '../../../common/constants/verification-status.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  EMPLOYEE_PROFILE_REPOSITORY,
  type EmployeeProfileRepository,
} from '../domain/employee-profile.js';
import { employeeNotFound } from '../domain/employees.errors.js';
import { EMPLOYEES_POLICY, type EmployeesPolicy } from './employees-policy.js';

export interface EmployeeReviewsPageView {
  items: Array<{
    id: string;
    rating: number;
    comment: string | null;
    employerDisplayName: string;
    placementId: string;
    createdAt: Date;
    reply: { body: string; createdAt: Date } | null;
  }>;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable()
export class ListEmployeeReviewsUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(EMPLOYEE_PROFILE_REPOSITORY) private readonly profiles: EmployeeProfileRepository,
    @Inject(EMPLOYEES_POLICY) private readonly policy: EmployeesPolicy,
  ) {}

  async execute(input: {
    employeeUserId: string;
    page?: number;
    limit?: number;
  }): Promise<EmployeeReviewsPageView> {
    const user = await this.users.findById(input.employeeUserId);
    if (!user || user.deletedAt || user.role !== UserRole.Employee) {
      throw employeeNotFound();
    }
    const profile = await this.profiles.findByUserId(input.employeeUserId);
    if (!profile || profile.verificationStatus !== VerificationStatus.Approved) {
      throw employeeNotFound();
    }

    const page = Math.max(1, input.page ?? 1);
    const limit = Math.min(
      this.policy.paginationMaxLimit,
      Math.max(1, input.limit ?? this.policy.paginationDefaultLimit),
    );

    // P1 : lecture vide jusqu'au module avis (écriture réservée aux placements FINALIZED).
    return {
      items: [],
      meta: {
        page,
        limit,
        total: 0,
        totalPages: 1,
      },
    };
  }
}
