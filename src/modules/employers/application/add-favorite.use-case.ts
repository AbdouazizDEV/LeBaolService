import { Inject, Injectable } from '@nestjs/common';
import { UserRole } from '../../../common/constants/user-role.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  EMPLOYER_FAVORITE_REPOSITORY,
  type EmployerFavoriteRepository,
} from '../domain/employer-favorite.js';
import { employeeNotFound, favoriteAlreadyExists } from '../domain/employers.errors.js';

@Injectable()
export class AddFavoriteUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(EMPLOYER_FAVORITE_REPOSITORY) private readonly favorites: EmployerFavoriteRepository,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(input: {
    employerUserId: string;
    employeeUserId: string;
  }): Promise<{ employeeId: string; favoritedAt: Date }> {
    const employee = await this.users.findById(input.employeeUserId);
    if (
      !employee ||
      employee.deletedAt ||
      employee.role !== UserRole.Employee ||
      employee.id === input.employerUserId
    ) {
      throw employeeNotFound();
    }

    const existing = await this.favorites.findPair(input.employerUserId, input.employeeUserId);
    if (existing) {
      throw favoriteAlreadyExists();
    }

    const now = this.clock.now();
    await this.favorites.insert({
      id: this.uuids.next(),
      employerUserId: input.employerUserId,
      employeeUserId: input.employeeUserId,
      createdAt: now,
    });

    return { employeeId: input.employeeUserId, favoritedAt: now };
  }
}
