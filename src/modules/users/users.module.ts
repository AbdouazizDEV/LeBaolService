import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '../../database/database.module.js';
import { SharedModule } from '../../shared/shared.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { MediaModule } from '../media/media.module.js';
import { ConfirmPhoneChangeUseCase } from './application/confirm-phone-change.use-case.js';
import { GetConsentsUseCase } from './application/get-consents.use-case.js';
import { GetMyAccountUseCase } from './application/get-my-account.use-case.js';
import { RequestAccountDeletionUseCase } from './application/request-account-deletion.use-case.js';
import { RequestDataExportUseCase } from './application/request-data-export.use-case.js';
import { RequestPhoneChangeUseCase } from './application/request-phone-change.use-case.js';
import { UpdateConsentsUseCase } from './application/update-consents.use-case.js';
import { UpdateMyAccountUseCase } from './application/update-my-account.use-case.js';
import { USERS_POLICY, createUsersPolicy } from './application/users-policy.js';
import { ACCOUNT_DELETION_REQUEST_REPOSITORY } from './domain/account-deletion-request.js';
import { DATA_EXPORT_REQUEST_REPOSITORY } from './domain/data-export-request.js';
import { PHONE_CHANGE_REQUEST_REPOSITORY } from './domain/phone-change-request.js';
import { USER_CONSENT_REPOSITORY } from './domain/user-consent.js';
import { AccountDeletionRequestOrmEntity } from './infrastructure/account-deletion-request.orm-entity.js';
import { DataExportRequestOrmEntity } from './infrastructure/data-export-request.orm-entity.js';
import { PhoneChangeRequestOrmEntity } from './infrastructure/phone-change-request.orm-entity.js';
import { TypeOrmAccountDeletionRequestRepository } from './infrastructure/typeorm-account-deletion-request.repository.js';
import { TypeOrmDataExportRequestRepository } from './infrastructure/typeorm-data-export-request.repository.js';
import { TypeOrmPhoneChangeRequestRepository } from './infrastructure/typeorm-phone-change-request.repository.js';
import { TypeOrmUserConsentRepository } from './infrastructure/typeorm-user-consent.repository.js';
import { UserConsentOrmEntity } from './infrastructure/user-consent.orm-entity.js';
import { UsersController } from './presentation/users.controller.js';

const consents = { provide: USER_CONSENT_REPOSITORY, useClass: TypeOrmUserConsentRepository };
const phoneChanges = {
  provide: PHONE_CHANGE_REQUEST_REPOSITORY,
  useClass: TypeOrmPhoneChangeRequestRepository,
};
const dataExports = {
  provide: DATA_EXPORT_REQUEST_REPOSITORY,
  useClass: TypeOrmDataExportRequestRepository,
};
const deletions = {
  provide: ACCOUNT_DELETION_REQUEST_REPOSITORY,
  useClass: TypeOrmAccountDeletionRequestRepository,
};
const policy = { provide: USERS_POLICY, inject: [ConfigService], useFactory: createUsersPolicy };

@Module({
  imports: [
    SharedModule,
    DatabaseModule,
    AuthModule,
    MediaModule,
    TypeOrmModule.forFeature([
      UserConsentOrmEntity,
      PhoneChangeRequestOrmEntity,
      DataExportRequestOrmEntity,
      AccountDeletionRequestOrmEntity,
    ]),
  ],
  controllers: [UsersController],
  providers: [
    consents,
    phoneChanges,
    dataExports,
    deletions,
    policy,
    GetMyAccountUseCase,
    UpdateMyAccountUseCase,
    RequestPhoneChangeUseCase,
    ConfirmPhoneChangeUseCase,
    GetConsentsUseCase,
    UpdateConsentsUseCase,
    RequestDataExportUseCase,
    RequestAccountDeletionUseCase,
  ],
})
export class UsersModule {}
