import { Injectable } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type { JobCategory, JobCategoryRepository } from '../domain/job-category.js';
import { JobCategoryOrmEntity } from './job-category.orm-entity.js';

@Injectable()
export class TypeOrmJobCategoryRepository implements JobCategoryRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async listActive(): Promise<JobCategory[]> {
    const rows = await this.unitOfWork.manager().find(JobCategoryOrmEntity, {
      where: { deletedAt: IsNull() },
      order: { sortOrder: 'ASC', label: 'ASC' },
    });
    return rows.map(toDomain);
  }

  async findActiveById(id: string): Promise<JobCategory | null> {
    const row = await this.unitOfWork.manager().findOne(JobCategoryOrmEntity, {
      where: { id, deletedAt: IsNull() },
    });
    return row ? toDomain(row) : null;
  }

  async findActiveByCode(code: string): Promise<JobCategory | null> {
    const row = await this.unitOfWork.manager().findOne(JobCategoryOrmEntity, {
      where: { code, deletedAt: IsNull() },
    });
    return row ? toDomain(row) : null;
  }

  async insert(category: JobCategory): Promise<void> {
    await this.unitOfWork.manager().insert(JobCategoryOrmEntity, toRow(category));
  }

  async update(category: JobCategory): Promise<void> {
    await this.unitOfWork
      .manager()
      .update(JobCategoryOrmEntity, { id: category.id }, toRow(category));
  }
}

function toRow(category: JobCategory): JobCategoryOrmEntity {
  return {
    id: category.id,
    code: category.code,
    label: category.label,
    description: category.description,
    sortOrder: category.sortOrder,
    deletedAt: category.deletedAt,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

function toDomain(row: JobCategoryOrmEntity): JobCategory {
  return {
    id: row.id,
    code: row.code,
    label: row.label,
    description: row.description,
    sortOrder: row.sortOrder,
    deletedAt: row.deletedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
