import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import { JOB_CATEGORY_REPOSITORY, type JobCategoryRepository } from '../domain/job-category.js';
import { SKILL_REPOSITORY, type SkillRepository } from '../domain/skill.js';
import { catalogCodeTaken, catalogInUse, catalogNotFound } from '../domain/catalogs.errors.js';
import {
  assertCatalogCode,
  assertCatalogDescription,
  assertCatalogLabel,
  toJobCategoryView,
  type JobCategoryView,
} from './catalog.mapper.js';
import { CATALOGS_POLICY, type CatalogsPolicy } from './catalogs-policy.js';

@Injectable()
export class ListJobCategoriesUseCase {
  constructor(
    @Inject(JOB_CATEGORY_REPOSITORY) private readonly categories: JobCategoryRepository,
  ) {}

  execute(): Promise<JobCategoryView[]> {
    return this.categories.listActive().then((rows) => rows.map(toJobCategoryView));
  }
}

@Injectable()
export class GetJobCategoryUseCase {
  constructor(
    @Inject(JOB_CATEGORY_REPOSITORY) private readonly categories: JobCategoryRepository,
  ) {}

  async execute(id: string): Promise<JobCategoryView> {
    const category = await this.categories.findActiveById(id);
    if (!category) {
      throw catalogNotFound('job-category');
    }
    return toJobCategoryView(category);
  }
}

@Injectable()
export class CreateJobCategoryUseCase {
  constructor(
    @Inject(JOB_CATEGORY_REPOSITORY) private readonly categories: JobCategoryRepository,
    @Inject(CATALOGS_POLICY) private readonly policy: CatalogsPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(input: {
    code: string;
    label: string;
    description?: string;
    sortOrder?: number;
  }): Promise<JobCategoryView> {
    const code = assertCatalogCode(input.code, 'code', this.policy);
    const existing = await this.categories.findActiveByCode(code);
    if (existing) {
      throw catalogCodeTaken('code');
    }

    const now = this.clock.now();
    const category = {
      id: this.uuids.next(),
      code,
      label: assertCatalogLabel(input.label, 'label', this.policy),
      description: assertCatalogDescription(input.description, this.policy) ?? null,
      sortOrder: input.sortOrder ?? 0,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    await this.categories.insert(category);
    return toJobCategoryView(category);
  }
}

@Injectable()
export class UpdateJobCategoryUseCase {
  constructor(
    @Inject(JOB_CATEGORY_REPOSITORY) private readonly categories: JobCategoryRepository,
    @Inject(CATALOGS_POLICY) private readonly policy: CatalogsPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(input: {
    id: string;
    code?: string;
    label?: string;
    description?: string | null;
    sortOrder?: number;
  }): Promise<JobCategoryView> {
    const category = await this.categories.findActiveById(input.id);
    if (!category) {
      throw catalogNotFound('job-category');
    }

    if (input.code !== undefined) {
      const code = assertCatalogCode(input.code, 'code', this.policy);
      const conflict = await this.categories.findActiveByCode(code);
      if (conflict && conflict.id !== category.id) {
        throw catalogCodeTaken('code');
      }
      category.code = code;
    }
    if (input.label !== undefined) {
      category.label = assertCatalogLabel(input.label, 'label', this.policy);
    }
    if (input.description !== undefined) {
      category.description = assertCatalogDescription(input.description, this.policy) ?? null;
    }
    if (input.sortOrder !== undefined) {
      category.sortOrder = input.sortOrder;
    }
    category.updatedAt = this.clock.now();
    await this.categories.update(category);
    return toJobCategoryView(category);
  }
}

@Injectable()
export class DeleteJobCategoryUseCase {
  constructor(
    @Inject(JOB_CATEGORY_REPOSITORY) private readonly categories: JobCategoryRepository,
    @Inject(SKILL_REPOSITORY) private readonly skills: SkillRepository,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(id: string): Promise<{ id: string; deleted: true }> {
    const category = await this.categories.findActiveById(id);
    if (!category) {
      throw catalogNotFound('job-category');
    }
    const linked = await this.skills.countActiveByCategory(id);
    if (linked > 0) {
      throw catalogInUse('job-category');
    }
    category.deletedAt = this.clock.now();
    category.updatedAt = category.deletedAt;
    await this.categories.update(category);
    return { id, deleted: true };
  }
}
