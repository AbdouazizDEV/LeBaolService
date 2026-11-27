import { Injectable } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { TypeOrmUnitOfWork } from '../../../database/typeorm-unit-of-work.js';
import type { Skill, SkillRepository } from '../domain/skill.js';
import { SkillOrmEntity } from './skill.orm-entity.js';

@Injectable()
export class TypeOrmSkillRepository implements SkillRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async listActive(categoryId?: string): Promise<Skill[]> {
    const rows = await this.unitOfWork.manager().find(SkillOrmEntity, {
      where: {
        deletedAt: IsNull(),
        ...(categoryId ? { categoryId } : {}),
      },
      order: { label: 'ASC' },
    });
    return rows.map(toDomain);
  }

  async findActiveById(id: string): Promise<Skill | null> {
    const row = await this.unitOfWork.manager().findOne(SkillOrmEntity, {
      where: { id, deletedAt: IsNull() },
    });
    return row ? toDomain(row) : null;
  }

  async findActiveByCategoryAndCode(categoryId: string, code: string): Promise<Skill | null> {
    const row = await this.unitOfWork.manager().findOne(SkillOrmEntity, {
      where: { categoryId, code, deletedAt: IsNull() },
    });
    return row ? toDomain(row) : null;
  }

  async countActiveByCategory(categoryId: string): Promise<number> {
    return this.unitOfWork.manager().count(SkillOrmEntity, {
      where: { categoryId, deletedAt: IsNull() },
    });
  }

  async insert(skill: Skill): Promise<void> {
    await this.unitOfWork.manager().insert(SkillOrmEntity, toRow(skill));
  }

  async update(skill: Skill): Promise<void> {
    await this.unitOfWork.manager().update(SkillOrmEntity, { id: skill.id }, toRow(skill));
  }
}

function toRow(skill: Skill): SkillOrmEntity {
  return {
    id: skill.id,
    categoryId: skill.categoryId,
    code: skill.code,
    label: skill.label,
    deletedAt: skill.deletedAt,
    createdAt: skill.createdAt,
    updatedAt: skill.updatedAt,
  };
}

function toDomain(row: SkillOrmEntity): Skill {
  return {
    id: row.id,
    categoryId: row.categoryId,
    code: row.code,
    label: row.label,
    deletedAt: row.deletedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
