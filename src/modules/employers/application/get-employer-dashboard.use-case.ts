import { Inject, Injectable } from '@nestjs/common';
import {
  EMPLOYER_FAVORITE_REPOSITORY,
  type EmployerFavoriteRepository,
} from '../domain/employer-favorite.js';
import {
  EMPLOYER_PROFILE_REPOSITORY,
  type EmployerProfileRepository,
} from '../domain/employer-profile.js';

export interface EmployerDashboardView {
  profileComplete: boolean;
  placements: {
    requested: number;
    accepted: number;
    feePending: number;
    feePaid: number;
    finalized: number;
  };
  missions: {
    active: number;
    completed: number;
  };
  subscription: Record<string, never> | null;
  favoritesCount: number;
}

@Injectable()
export class GetEmployerDashboardUseCase {
  constructor(
    @Inject(EMPLOYER_PROFILE_REPOSITORY) private readonly profiles: EmployerProfileRepository,
    @Inject(EMPLOYER_FAVORITE_REPOSITORY) private readonly favorites: EmployerFavoriteRepository,
  ) {}

  async execute(userId: string): Promise<EmployerDashboardView> {
    const profile = await this.profiles.findByUserId(userId);
    const favoritesCount = await this.favorites.countByEmployer(userId);

    return {
      profileComplete: profile !== null,
      placements: {
        requested: 0,
        accepted: 0,
        feePending: 0,
        feePaid: 0,
        finalized: 0,
      },
      missions: {
        active: 0,
        completed: 0,
      },
      subscription: null,
      favoritesCount,
    };
  }
}
