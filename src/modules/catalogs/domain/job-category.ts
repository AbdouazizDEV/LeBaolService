export interface JobCategory {
  id: string;
  code: string;
  label: string;
  description: string | null;
  sortOrder: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export const JOB_CATEGORY_REPOSITORY = Symbol('JOB_CATEGORY_REPOSITORY');

export interface JobCategoryRepository {
  listActive(): Promise<JobCategory[]>;
  findActiveById(id: string): Promise<JobCategory | null>;
  findActiveByCode(code: string): Promise<JobCategory | null>;
  insert(category: JobCategory): Promise<void>;
  update(category: JobCategory): Promise<void>;
}
