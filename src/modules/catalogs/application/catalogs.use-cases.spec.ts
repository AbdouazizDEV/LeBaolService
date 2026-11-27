/* eslint-disable @typescript-eslint/require-await -- doubles synchrones des ports async */
import {
  CreateJobCategoryUseCase,
  DeleteJobCategoryUseCase,
  ListJobCategoriesUseCase,
} from './job-categories.use-cases.js';
import { CreateSkillUseCase, ListSkillsUseCase } from './skills.use-cases.js';
import { CreateZoneUseCase, DeleteZoneUseCase, ListZonesUseCase } from './zones.use-cases.js';
import type { JobCategory, JobCategoryRepository } from '../domain/job-category.js';
import type { Skill, SkillRepository } from '../domain/skill.js';
import type { Zone, ZoneRepository } from '../domain/zone.js';
import type { CatalogsPolicy } from './catalogs-policy.js';

const policy: CatalogsPolicy = {
  codeMaxLength: 64,
  labelMaxLength: 120,
  descriptionMaxLength: 500,
};

class FakeClock {
  now(): Date {
    return new Date('2026-11-27T01:30:00.000Z');
  }
}

class SequenceIds {
  private n = 0;
  next(): string {
    this.n += 1;
    return `00000000-0000-4000-8000-${this.n.toString().padStart(12, '0')}`;
  }
}

class MemoryCategories implements JobCategoryRepository {
  rows: JobCategory[] = [];
  async listActive(): Promise<JobCategory[]> {
    return this.rows.filter((row) => !row.deletedAt);
  }
  async findActiveById(id: string): Promise<JobCategory | null> {
    return this.rows.find((row) => row.id === id && !row.deletedAt) ?? null;
  }
  async findActiveByCode(code: string): Promise<JobCategory | null> {
    return this.rows.find((row) => row.code === code && !row.deletedAt) ?? null;
  }
  async insert(category: JobCategory): Promise<void> {
    this.rows.push({ ...category });
  }
  async update(category: JobCategory): Promise<void> {
    const index = this.rows.findIndex((row) => row.id === category.id);
    this.rows[index] = { ...category };
  }
}

class MemorySkills implements SkillRepository {
  rows: Skill[] = [];
  async listActive(categoryId?: string): Promise<Skill[]> {
    return this.rows.filter(
      (row) => !row.deletedAt && (categoryId === undefined || row.categoryId === categoryId),
    );
  }
  async findActiveById(id: string): Promise<Skill | null> {
    return this.rows.find((row) => row.id === id && !row.deletedAt) ?? null;
  }
  async findActiveByCategoryAndCode(categoryId: string, code: string): Promise<Skill | null> {
    return (
      this.rows.find(
        (row) => row.categoryId === categoryId && row.code === code && !row.deletedAt,
      ) ?? null
    );
  }
  async countActiveByCategory(categoryId: string): Promise<number> {
    return this.rows.filter((row) => row.categoryId === categoryId && !row.deletedAt).length;
  }
  async insert(skill: Skill): Promise<void> {
    this.rows.push({ ...skill });
  }
  async update(skill: Skill): Promise<void> {
    const index = this.rows.findIndex((row) => row.id === skill.id);
    this.rows[index] = { ...skill };
  }
}

class MemoryZones implements ZoneRepository {
  rows: Zone[] = [];
  async listActive(parentId?: string | null): Promise<Zone[]> {
    return this.rows.filter((row) => {
      if (row.deletedAt) {
        return false;
      }
      if (parentId === undefined) {
        return true;
      }
      return row.parentId === parentId;
    });
  }
  async findActiveById(id: string): Promise<Zone | null> {
    return this.rows.find((row) => row.id === id && !row.deletedAt) ?? null;
  }
  async findActiveByCode(code: string): Promise<Zone | null> {
    return this.rows.find((row) => row.code === code && !row.deletedAt) ?? null;
  }
  async countActiveChildren(parentId: string): Promise<number> {
    return this.rows.filter((row) => row.parentId === parentId && !row.deletedAt).length;
  }
  async insert(zone: Zone): Promise<void> {
    this.rows.push({ ...zone });
  }
  async update(zone: Zone): Promise<void> {
    const index = this.rows.findIndex((row) => row.id === zone.id);
    this.rows[index] = { ...zone };
  }
}

describe('Catalogs use-cases', () => {
  const clock = new FakeClock();
  const uuids = new SequenceIds();
  const categories = new MemoryCategories();
  const skills = new MemorySkills();
  const zones = new MemoryZones();

  beforeEach(() => {
    categories.rows = [];
    skills.rows = [];
    zones.rows = [];
  });

  it('manages job categories, skills and zones with soft delete rules', async () => {
    const createCategory = new CreateJobCategoryUseCase(categories, policy, clock, uuids);
    const category = await createCategory.execute({
      code: 'menage',
      label: 'Ménage',
      sortOrder: 1,
    });
    expect(category.code).toBe('menage');

    const createSkill = new CreateSkillUseCase(skills, categories, policy, clock, uuids);
    const skill = await createSkill.execute({
      categoryId: category.id,
      code: 'repassage',
      label: 'Repassage',
    });
    expect(skill.categoryId).toBe(category.id);

    const listedSkills = await new ListSkillsUseCase(skills).execute(category.id);
    expect(listedSkills).toHaveLength(1);

    await expect(
      new DeleteJobCategoryUseCase(categories, skills, clock).execute(category.id),
    ).rejects.toMatchObject({ code: 'CATALOG_IN_USE' });

    const createZone = new CreateZoneUseCase(zones, policy, clock, uuids);
    const root = await createZone.execute({ code: 'dakar', label: 'Dakar' });
    const child = await createZone.execute({
      code: 'dakar-plateau',
      label: 'Plateau',
      parentId: root.id,
    });
    expect(child.parentId).toBe(root.id);

    const roots = await new ListZonesUseCase(zones).execute(null);
    expect(roots).toHaveLength(1);

    await expect(new DeleteZoneUseCase(zones, clock).execute(root.id)).rejects.toMatchObject({
      code: 'CATALOG_IN_USE',
    });

    await new DeleteZoneUseCase(zones, clock).execute(child.id);
    await new DeleteZoneUseCase(zones, clock).execute(root.id);
    expect(await new ListZonesUseCase(zones).execute()).toHaveLength(0);

    expect(await new ListJobCategoriesUseCase(categories).execute()).toHaveLength(1);
  });
});
