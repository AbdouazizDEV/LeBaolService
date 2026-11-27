import { Inject, Injectable } from '@nestjs/common';
import { EMPLOYEES_POLICY, type EmployeesPolicy } from './employees-policy.js';

export interface EmployeeEarningsView {
  currency: string;
  totalReceivedAmount: number;
  items: Array<{
    id: string;
    amount: number;
    currency: string;
    type: string;
    status: string;
    placementId: string | null;
    paidAt: Date | null;
    createdAt: Date;
  }>;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable()
export class GetMyEarningsUseCase {
  constructor(@Inject(EMPLOYEES_POLICY) private readonly policy: EmployeesPolicy) {}

  execute(input: { userId: string; page?: number; limit?: number }): Promise<EmployeeEarningsView> {
    void input.userId;
    const page = Math.max(1, input.page ?? 1);
    const limit = Math.min(
      this.policy.paginationMaxLimit,
      Math.max(1, input.limit ?? this.policy.paginationDefaultLimit),
    );

    // P1 : historique vide tant que le module paiements / missions n'est pas branché.
    return Promise.resolve({
      currency: this.policy.defaultCurrency,
      totalReceivedAmount: 0,
      items: [],
      meta: {
        page,
        limit,
        total: 0,
        totalPages: 1,
      },
    });
  }
}
