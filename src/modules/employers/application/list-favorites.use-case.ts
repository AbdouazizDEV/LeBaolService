import { Inject, Injectable } from '@nestjs/common';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  EMPLOYER_FAVORITE_REPOSITORY,
  type EmployerFavoriteRepository,
} from '../domain/employer-favorite.js';
import { EMPLOYERS_POLICY, type EmployersPolicy } from './employers-policy.js';

export interface FavoriteEmployeeCard {
  employeeId: string;
  firstName: string;
  lastName: string;
  locale: string;
  photoMediaId: string | null;
  favoritedAt: Date;
}

export interface FavoritesPageView {
  items: FavoriteEmployeeCard[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable()
export class ListFavoritesUseCase {
  constructor(
    @Inject(EMPLOYER_FAVORITE_REPOSITORY) private readonly favorites: EmployerFavoriteRepository,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(EMPLOYERS_POLICY) private readonly policy: EmployersPolicy,
  ) {}

  async execute(input: {
    employerUserId: string;
    page?: number;
    limit?: number;
  }): Promise<FavoritesPageView> {
    const page = Math.max(1, input.page ?? 1);
    const limit = Math.min(
      this.policy.paginationMaxLimit,
      Math.max(1, input.limit ?? this.policy.paginationDefaultLimit),
    );
    const offset = (page - 1) * limit;
    const result = await this.favorites.listByEmployer(input.employerUserId, offset, limit);

    const items: FavoriteEmployeeCard[] = [];
    for (const favorite of result.items) {
      const employee = await this.users.findById(favorite.employeeUserId);
      if (!employee || employee.deletedAt) {
        continue;
      }
      items.push({
        employeeId: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        locale: employee.locale,
        photoMediaId: employee.photoMediaId,
        favoritedAt: favorite.createdAt,
      });
    }

    return {
      items,
      meta: {
        page,
        limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / limit)),
      },
    };
  }
}
