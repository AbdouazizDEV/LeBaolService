import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '../../database/database.module.js';
import { SharedModule } from '../../shared/shared.module.js';
import { CATALOGS_POLICY, createCatalogsPolicy } from './application/catalogs-policy.js';
import {
  CreateJobCategoryUseCase,
  DeleteJobCategoryUseCase,
  GetJobCategoryUseCase,
  ListJobCategoriesUseCase,
  UpdateJobCategoryUseCase,
} from './application/job-categories.use-cases.js';
import {
  CreateSkillUseCase,
  DeleteSkillUseCase,
  ListSkillsUseCase,
  UpdateSkillUseCase,
} from './application/skills.use-cases.js';
import {
  CreateZoneUseCase,
  DeleteZoneUseCase,
  GetZoneUseCase,
  ListZonesUseCase,
  UpdateZoneUseCase,
} from './application/zones.use-cases.js';
import { JOB_CATEGORY_REPOSITORY } from './domain/job-category.js';
import { SKILL_REPOSITORY } from './domain/skill.js';
import { ZONE_REPOSITORY } from './domain/zone.js';
import { JobCategoryOrmEntity } from './infrastructure/job-category.orm-entity.js';
import { SkillOrmEntity } from './infrastructure/skill.orm-entity.js';
import { TypeOrmJobCategoryRepository } from './infrastructure/typeorm-job-category.repository.js';
import { TypeOrmSkillRepository } from './infrastructure/typeorm-skill.repository.js';
import { TypeOrmZoneRepository } from './infrastructure/typeorm-zone.repository.js';
import { ZoneOrmEntity } from './infrastructure/zone.orm-entity.js';
import { JobCategoriesController } from './presentation/job-categories.controller.js';
import { SkillsController } from './presentation/skills.controller.js';
import { ZonesController } from './presentation/zones.controller.js';

const categories = {
  provide: JOB_CATEGORY_REPOSITORY,
  useClass: TypeOrmJobCategoryRepository,
};
const skills = {
  provide: SKILL_REPOSITORY,
  useClass: TypeOrmSkillRepository,
};
const zones = {
  provide: ZONE_REPOSITORY,
  useClass: TypeOrmZoneRepository,
};
const policy = {
  provide: CATALOGS_POLICY,
  inject: [ConfigService],
  useFactory: createCatalogsPolicy,
};

@Module({
  imports: [
    SharedModule,
    DatabaseModule,
    TypeOrmModule.forFeature([JobCategoryOrmEntity, SkillOrmEntity, ZoneOrmEntity]),
  ],
  controllers: [JobCategoriesController, SkillsController, ZonesController],
  providers: [
    categories,
    skills,
    zones,
    policy,
    ListJobCategoriesUseCase,
    GetJobCategoryUseCase,
    CreateJobCategoryUseCase,
    UpdateJobCategoryUseCase,
    DeleteJobCategoryUseCase,
    ListSkillsUseCase,
    CreateSkillUseCase,
    UpdateSkillUseCase,
    DeleteSkillUseCase,
    ListZonesUseCase,
    GetZoneUseCase,
    CreateZoneUseCase,
    UpdateZoneUseCase,
    DeleteZoneUseCase,
  ],
  exports: [categories, skills, zones],
})
export class CatalogsModule {}
