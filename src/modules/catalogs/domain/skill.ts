export interface Skill {
  id: string;
  categoryId: string;
  code: string;
  label: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export const SKILL_REPOSITORY = Symbol('SKILL_REPOSITORY');

export interface SkillRepository {
  listActive(categoryId?: string): Promise<Skill[]>;
  findActiveById(id: string): Promise<Skill | null>;
  findActiveByCategoryAndCode(categoryId: string, code: string): Promise<Skill | null>;
  countActiveByCategory(categoryId: string): Promise<number>;
  insert(skill: Skill): Promise<void>;
  update(skill: Skill): Promise<void>;
}
