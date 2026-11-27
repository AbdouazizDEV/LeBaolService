import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '../../database/database.module.js';
import { SharedModule } from '../../shared/shared.module.js';
import { CreateUploadSignatureUseCase } from './application/create-upload-signature.use-case.js';
import { DeleteMediaUseCase } from './application/delete-media.use-case.js';
import { GetMediaUseCase } from './application/get-media.use-case.js';
import { ListMyMediaUseCase } from './application/list-my-media.use-case.js';
import { MEDIA_POLICY, createMediaPolicy } from './application/media-policy.js';
import { UploadMediaUseCase } from './application/upload-media.use-case.js';
import { MEDIA_ASSET_REPOSITORY } from './domain/media-asset.js';
import { MediaAssetOrmEntity } from './infrastructure/media-asset.orm-entity.js';
import { TypeOrmMediaAssetRepository } from './infrastructure/typeorm-media-asset.repository.js';
import { MediaController } from './presentation/media.controller.js';

const assets = { provide: MEDIA_ASSET_REPOSITORY, useClass: TypeOrmMediaAssetRepository };
const policy = { provide: MEDIA_POLICY, inject: [ConfigService], useFactory: createMediaPolicy };

@Module({
  imports: [SharedModule, DatabaseModule, TypeOrmModule.forFeature([MediaAssetOrmEntity])],
  controllers: [MediaController],
  providers: [
    assets,
    policy,
    UploadMediaUseCase,
    ListMyMediaUseCase,
    GetMediaUseCase,
    DeleteMediaUseCase,
    CreateUploadSignatureUseCase,
  ],
  exports: [assets],
})
export class MediaModule {}
