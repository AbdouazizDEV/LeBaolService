import { Inject, Injectable } from '@nestjs/common';
import {
  EMPLOYER_FAVORITE_REPOSITORY,
  type EmployerFavoriteRepository,
} from '../domain/employer-favorite.js';
import { favoriteNotFound } from '../domain/employers.errors.js';

@Injectable()
export class RemoveFavoriteUseCase {
  constructor(
    @Inject(EMPLOYER_FAVORITE_REPOSITORY) private readonly favorites: EmployerFavoriteRepository,
  ) {}

  async execute(input: {
    employerUserId: string;
    employeeUserId: string;
  }): Promise<{ employeeId: string; removed: true }> {
    const removed = await this.favorites.deletePair(input.employerUserId, input.employeeUserId);
    if (!removed) {
      throw favoriteNotFound();
    }
    return { employeeId: input.employeeUserId, removed: true };
  }
}
