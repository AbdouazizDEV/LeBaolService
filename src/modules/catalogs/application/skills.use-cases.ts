import { Inject, Injectable } from '@nestjs/common';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import { JOB_CATEGORY_REPOSITORY, type JobCategoryRepository } from '../domain/job-category.js';
import { SKILL_REPOSITORY, type SkillRepository } from '../domain/skill.js';
import { catalogCodeTaken, catalogNotFound } from '../domain/catalogs.errors.js';
import {
  assertCatalogCode,
  assertCatalogLabel,
  toSkillView,
  type SkillView,
} from './catalog.mapper.js';
import { CATALOGS_POLICY, type CatalogsPolicy } from './catalogs-policy.js';

@Injectable()
export class ListSkillsUseCase {
  constructor(@Inject(SKILL_REPOSITORY) private readonly skills: SkillRepository) {}

  execute(categoryId?: string): Promise<SkillView[]> {
    return this.skills.listActive(categoryId).then((rows) => rows.map(toSkillView));
  }
}

@Injectable()
export class CreateSkillUseCase {
  constructor(
    @Inject(SKILL_REPOSITORY) private readonly skills: SkillRepository,
    @Inject(JOB_CATEGORY_REPOSITORY) private readonly categories: JobCategoryRepository,
    @Inject(CATALOGS_POLICY) private readonly policy: CatalogsPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(input: { categoryId: string; code: string; label: string }): Promise<SkillView> {
    const category = await this.categories.findActiveById(input.categoryId);
    if (!category) {
      throw catalogNotFound('job-category');
    }

    const code = assertCatalogCode(input.code, 'code', this.policy);
    const existing = await this.skills.findActiveByCategoryAndCode(input.categoryId, code);
    if (existing) {
      throw catalogCodeTaken('code');
    }

    const now = this.clock.now();
    const skill = {
      id: this.uuids.next(),
      categoryId: input.categoryId,
      code,
      label: assertCatalogLabel(input.label, 'label', this.policy),
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    await this.skills.insert(skill);
    return toSkillView(skill);
  }
}

@Injectable()
export class UpdateSkillUseCase {
  constructor(
    @Inject(SKILL_REPOSITORY) private readonly skills: SkillRepository,
    @Inject(JOB_CATEGORY_REPOSITORY) private readonly categories: JobCategoryRepository,
    @Inject(CATALOGS_POLICY) private readonly policy: CatalogsPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(input: {
    id: string;
    categoryId?: string;
    code?: string;
    label?: string;
  }): Promise<SkillView> {
    const skill = await this.skills.findActiveById(input.id);
    if (!skill) {
      throw catalogNotFound('skill');
    }

    if (input.categoryId !== undefined) {
      const category = await this.categories.findActiveById(input.categoryId);
      if (!category) {
        throw catalogNotFound('job-category');
      }
      skill.categoryId = input.categoryId;
    }
    if (input.code !== undefined) {
      skill.code = assertCatalogCode(input.code, 'code', this.policy);
    }
    if (input.label !== undefined) {
      skill.label = assertCatalogLabel(input.label, 'label', this.policy);
    }

    const conflict = await this.skills.findActiveByCategoryAndCode(skill.categoryId, skill.code);
    if (conflict && conflict.id !== skill.id) {
      throw catalogCodeTaken('code');
    }

    skill.updatedAt = this.clock.now();
    await this.skills.update(skill);
    return toSkillView(skill);
  }
}

@Injectable()
export class DeleteSkillUseCase {
  constructor(
    @Inject(SKILL_REPOSITORY) private readonly skills: SkillRepository,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(id: string): Promise<{ id: string; deleted: true }> {
    const skill = await this.skills.findActiveById(id);
    if (!skill) {
      throw catalogNotFound('skill');
    }
    skill.deletedAt = this.clock.now();
    skill.updatedAt = skill.deletedAt;
    await this.skills.update(skill);
    return { id, deleted: true };
  }
}
