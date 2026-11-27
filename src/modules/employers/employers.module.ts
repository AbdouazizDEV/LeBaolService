import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '../../database/database.module.js';
import { SharedModule } from '../../shared/shared.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { MediaModule } from '../media/media.module.js';
import { AddFavoriteUseCase } from './application/add-favorite.use-case.js';
import { CreateEmployerProfileUseCase } from './application/create-employer-profile.use-case.js';
import { EMPLOYERS_POLICY, createEmployersPolicy } from './application/employers-policy.js';
import { GetEmployerByIdUseCase } from './application/get-employer-by-id.use-case.js';
import { GetEmployerDashboardUseCase } from './application/get-employer-dashboard.use-case.js';
import { GetMyEmployerProfileUseCase } from './application/get-my-employer-profile.use-case.js';
import { ListFavoritesUseCase } from './application/list-favorites.use-case.js';
import { RemoveFavoriteUseCase } from './application/remove-favorite.use-case.js';
import { UpdateEmployerProfileUseCase } from './application/update-employer-profile.use-case.js';
import { EMPLOYER_FAVORITE_REPOSITORY } from './domain/employer-favorite.js';
import { EMPLOYER_PROFILE_REPOSITORY } from './domain/employer-profile.js';
import { EmployerFavoriteOrmEntity } from './infrastructure/employer-favorite.orm-entity.js';
import { EmployerProfileOrmEntity } from './infrastructure/employer-profile.orm-entity.js';
import { TypeOrmEmployerFavoriteRepository } from './infrastructure/typeorm-employer-favorite.repository.js';
import { TypeOrmEmployerProfileRepository } from './infrastructure/typeorm-employer-profile.repository.js';
import { EmployersController } from './presentation/employers.controller.js';

const profiles = {
  provide: EMPLOYER_PROFILE_REPOSITORY,
  useClass: TypeOrmEmployerProfileRepository,
};
const favorites = {
  provide: EMPLOYER_FAVORITE_REPOSITORY,
  useClass: TypeOrmEmployerFavoriteRepository,
};
const policy = {
  provide: EMPLOYERS_POLICY,
  inject: [ConfigService],
  useFactory: createEmployersPolicy,
};

@Module({
  imports: [
    SharedModule,
    DatabaseModule,
    AuthModule,
    MediaModule,
    TypeOrmModule.forFeature([EmployerProfileOrmEntity, EmployerFavoriteOrmEntity]),
  ],
  controllers: [EmployersController],
  providers: [
    profiles,
    favorites,
    policy,
    CreateEmployerProfileUseCase,
    GetMyEmployerProfileUseCase,
    UpdateEmployerProfileUseCase,
    GetEmployerDashboardUseCase,
    ListFavoritesUseCase,
    AddFavoriteUseCase,
    RemoveFavoriteUseCase,
    GetEmployerByIdUseCase,
  ],
})
export class EmployersModule {}
