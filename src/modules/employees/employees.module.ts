import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '../../database/database.module.js';
import { SharedModule } from '../../shared/shared.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { MediaModule } from '../media/media.module.js';
import { CreateEmployeeProfileUseCase } from './application/create-employee-profile.use-case.js';
import { EMPLOYEES_POLICY, createEmployeesPolicy } from './application/employees-policy.js';
import { GetEmployeeDashboardUseCase } from './application/get-employee-dashboard.use-case.js';
import { GetMyEarningsUseCase } from './application/get-my-earnings.use-case.js';
import { GetMyEmployeeProfileUseCase } from './application/get-my-employee-profile.use-case.js';
import { GetPublicEmployeeUseCase } from './application/get-public-employee.use-case.js';
import { ListEmployeeReviewsUseCase } from './application/list-employee-reviews.use-case.js';
import { ReplaceSkillsUseCase } from './application/replace-skills.use-case.js';
import { ReplaceZonesUseCase } from './application/replace-zones.use-case.js';
import { UpdateAvailabilityUseCase } from './application/update-availability.use-case.js';
import { UpdateEmployeeProfileUseCase } from './application/update-employee-profile.use-case.js';
import { EMPLOYEE_PROFILE_REPOSITORY } from './domain/employee-profile.js';
import { EmployeeProfileOrmEntity } from './infrastructure/employee-profile.orm-entity.js';
import { EmployeeSkillOrmEntity } from './infrastructure/employee-skill.orm-entity.js';
import { EmployeeZoneOrmEntity } from './infrastructure/employee-zone.orm-entity.js';
import { TypeOrmEmployeeProfileRepository } from './infrastructure/typeorm-employee-profile.repository.js';
import { EmployeesController } from './presentation/employees.controller.js';

const profiles = {
  provide: EMPLOYEE_PROFILE_REPOSITORY,
  useClass: TypeOrmEmployeeProfileRepository,
};
const policy = {
  provide: EMPLOYEES_POLICY,
  inject: [ConfigService],
  useFactory: createEmployeesPolicy,
};

@Module({
  imports: [
    SharedModule,
    DatabaseModule,
    AuthModule,
    MediaModule,
    TypeOrmModule.forFeature([
      EmployeeProfileOrmEntity,
      EmployeeSkillOrmEntity,
      EmployeeZoneOrmEntity,
    ]),
  ],
  controllers: [EmployeesController],
  providers: [
    profiles,
    policy,
    CreateEmployeeProfileUseCase,
    GetMyEmployeeProfileUseCase,
    UpdateEmployeeProfileUseCase,
    UpdateAvailabilityUseCase,
    ReplaceSkillsUseCase,
    ReplaceZonesUseCase,
    GetEmployeeDashboardUseCase,
    GetMyEarningsUseCase,
    GetPublicEmployeeUseCase,
    ListEmployeeReviewsUseCase,
  ],
})
export class EmployeesModule {}
