import { JOB_CATEGORY_CODE_PATTERN } from '../../../common/constants/validation.js';
import type { JobCategory } from '../domain/job-category.js';
import type { Skill } from '../domain/skill.js';
import type { Zone } from '../domain/zone.js';
import {
  catalogCodeInvalid,
  catalogDescriptionTooLong,
  catalogLabelInvalid,
} from '../domain/catalogs.errors.js';
import type { CatalogsPolicy } from './catalogs-policy.js';

export interface JobCategoryView {
  id: string;
  code: string;
  label: string;
  description: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SkillView {
  id: string;
  categoryId: string;
  code: string;
  label: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ZoneView {
  id: string;
  parentId: string | null;
  code: string;
  label: string;
  createdAt: Date;
  updatedAt: Date;
}

export function toJobCategoryView(category: JobCategory): JobCategoryView {
  return {
    id: category.id,
    code: category.code,
    label: category.label,
    description: category.description,
    sortOrder: category.sortOrder,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

export function toSkillView(skill: Skill): SkillView {
  return {
    id: skill.id,
    categoryId: skill.categoryId,
    code: skill.code,
    label: skill.label,
    createdAt: skill.createdAt,
    updatedAt: skill.updatedAt,
  };
}

export function toZoneView(zone: Zone): ZoneView {
  return {
    id: zone.id,
    parentId: zone.parentId,
    code: zone.code,
    label: zone.label,
    createdAt: zone.createdAt,
    updatedAt: zone.updatedAt,
  };
}

export function assertCatalogCode(value: string, field: string, policy: CatalogsPolicy): string {
  const trimmed = value.trim().toLowerCase();
  if (
    trimmed.length === 0 ||
    trimmed.length > policy.codeMaxLength ||
    !JOB_CATEGORY_CODE_PATTERN.test(trimmed)
  ) {
    throw catalogCodeInvalid(field);
  }
  return trimmed;
}

export function assertCatalogLabel(value: string, field: string, policy: CatalogsPolicy): string {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > policy.labelMaxLength) {
    throw catalogLabelInvalid(field);
  }
  return trimmed;
}

export function assertCatalogDescription(
  value: string | null | undefined,
  policy: CatalogsPolicy,
): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (trimmed.length > policy.descriptionMaxLength) {
    throw catalogDescriptionTooLong(policy.descriptionMaxLength);
  }
  return trimmed;
}
