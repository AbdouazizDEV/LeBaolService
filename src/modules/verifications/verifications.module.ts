import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '../../database/database.module.js';
import { SharedModule } from '../../shared/shared.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { EMPLOYEE_PROFILE_REPOSITORY } from '../employees/domain/employee-profile.js';
import { EmployeeProfileOrmEntity } from '../employees/infrastructure/employee-profile.orm-entity.js';
import { EmployeeSkillOrmEntity } from '../employees/infrastructure/employee-skill.orm-entity.js';
import { EmployeeZoneOrmEntity } from '../employees/infrastructure/employee-zone.orm-entity.js';
import { TypeOrmEmployeeProfileRepository } from '../employees/infrastructure/typeorm-employee-profile.repository.js';
import { MediaModule } from '../media/media.module.js';
import { AddReferenceUseCase } from './application/add-reference.use-case.js';
import { DeleteDocumentUseCase } from './application/delete-document.use-case.js';
import { DeleteReferenceUseCase } from './application/delete-reference.use-case.js';
import { DepositDocumentUseCase } from './application/deposit-document.use-case.js';
import { GetMyVerificationStatusUseCase } from './application/get-my-verification-status.use-case.js';
import { ListMyDocumentsUseCase } from './application/list-my-documents.use-case.js';
import { ListMyReferencesUseCase } from './application/list-my-references.use-case.js';
import { SubmitVerificationUseCase } from './application/submit-verification.use-case.js';
import {
  VERIFICATIONS_POLICY,
  createVerificationsPolicy,
} from './application/verifications-policy.js';
import { VERIFICATION_CASE_REPOSITORY } from './domain/verification-case.js';
import { VERIFICATION_DOCUMENT_REPOSITORY } from './domain/verification-document.js';
import { VERIFICATION_REFERENCE_REPOSITORY } from './domain/verification-reference.js';
import { TypeOrmVerificationCaseRepository } from './infrastructure/typeorm-verification-case.repository.js';
import { TypeOrmVerificationDocumentRepository } from './infrastructure/typeorm-verification-document.repository.js';
import { TypeOrmVerificationReferenceRepository } from './infrastructure/typeorm-verification-reference.repository.js';
import { VerificationCaseOrmEntity } from './infrastructure/verification-case.orm-entity.js';
import { VerificationDocumentOrmEntity } from './infrastructure/verification-document.orm-entity.js';
import { VerificationReferenceOrmEntity } from './infrastructure/verification-reference.orm-entity.js';
import { VerificationsController } from './presentation/verifications.controller.js';

const cases = {
  provide: VERIFICATION_CASE_REPOSITORY,
  useClass: TypeOrmVerificationCaseRepository,
};
const documents = {
  provide: VERIFICATION_DOCUMENT_REPOSITORY,
  useClass: TypeOrmVerificationDocumentRepository,
};
const references = {
  provide: VERIFICATION_REFERENCE_REPOSITORY,
  useClass: TypeOrmVerificationReferenceRepository,
};
const employeeProfiles = {
  provide: EMPLOYEE_PROFILE_REPOSITORY,
  useClass: TypeOrmEmployeeProfileRepository,
};
const policy = {
  provide: VERIFICATIONS_POLICY,
  inject: [ConfigService],
  useFactory: createVerificationsPolicy,
};

@Module({
  imports: [
    SharedModule,
    DatabaseModule,
    AuthModule,
    MediaModule,
    TypeOrmModule.forFeature([
      VerificationCaseOrmEntity,
      VerificationDocumentOrmEntity,
      VerificationReferenceOrmEntity,
      EmployeeProfileOrmEntity,
      EmployeeSkillOrmEntity,
      EmployeeZoneOrmEntity,
    ]),
  ],
  controllers: [VerificationsController],
  providers: [
    cases,
    documents,
    references,
    employeeProfiles,
    policy,
    DepositDocumentUseCase,
    ListMyDocumentsUseCase,
    DeleteDocumentUseCase,
    AddReferenceUseCase,
    ListMyReferencesUseCase,
    DeleteReferenceUseCase,
    SubmitVerificationUseCase,
    GetMyVerificationStatusUseCase,
  ],
})
export class VerificationsModule {}
