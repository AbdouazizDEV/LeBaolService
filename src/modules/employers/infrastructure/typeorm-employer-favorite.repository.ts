import { Injectable } from '@nestjs/common';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type {
  EmployerFavorite,
  EmployerFavoriteRepository,
  FavoritePage,
} from '../domain/employer-favorite.js';
import { EmployerFavoriteOrmEntity } from './employer-favorite.orm-entity.js';

@Injectable()
export class TypeOrmEmployerFavoriteRepository implements EmployerFavoriteRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async countByEmployer(employerUserId: string): Promise<number> {
    return this.unitOfWork.manager().count(EmployerFavoriteOrmEntity, {
      where: { employerUserId },
    });
  }

  async findPair(employerUserId: string, employeeUserId: string): Promise<EmployerFavorite | null> {
    const row = await this.unitOfWork.manager().findOne(EmployerFavoriteOrmEntity, {
      where: { employerUserId, employeeUserId },
    });
    return row ? toFavorite(row) : null;
  }

  async listByEmployer(
    employerUserId: string,
    offset: number,
    limit: number,
  ): Promise<FavoritePage> {
    const [rows, total] = await this.unitOfWork.manager().findAndCount(EmployerFavoriteOrmEntity, {
      where: { employerUserId },
      order: { createdAt: 'DESC' },
      skip: offset,
      take: limit,
    });
    return { items: rows.map(toFavorite), total };
  }

  async insert(favorite: EmployerFavorite): Promise<void> {
    await this.unitOfWork.manager().insert(EmployerFavoriteOrmEntity, {
      id: favorite.id,
      employerUserId: favorite.employerUserId,
      employeeUserId: favorite.employeeUserId,
      createdAt: favorite.createdAt,
    });
  }

  async deletePair(employerUserId: string, employeeUserId: string): Promise<boolean> {
    const result = await this.unitOfWork.manager().delete(EmployerFavoriteOrmEntity, {
      employerUserId,
      employeeUserId,
    });
    return (result.affected ?? 0) > 0;
  }
}

function toFavorite(row: EmployerFavoriteOrmEntity): EmployerFavorite {
  return {
    id: row.id,
    employerUserId: row.employerUserId,
    employeeUserId: row.employeeUserId,
    createdAt: row.createdAt,
  };
}
