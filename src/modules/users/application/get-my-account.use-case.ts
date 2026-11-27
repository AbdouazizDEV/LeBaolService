import { Inject, Injectable } from '@nestjs/common';
import type { PublicUser } from '../../auth/application/auth.mapper.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  MEDIA_ASSET_REPOSITORY,
  type MediaAssetRepository,
} from '../../media/domain/media-asset.js';
import { accountNotFound } from '../domain/users.errors.js';
import { toAccountProfile } from './account-profile.mapper.js';

@Injectable()
export class GetMyAccountUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(MEDIA_ASSET_REPOSITORY) private readonly media: MediaAssetRepository,
  ) {}

  async execute(userId: string): Promise<PublicUser> {
    const user = await this.users.findById(userId);
    if (!user || user.deletedAt) {
      throw accountNotFound();
    }

    return toAccountProfile(user, this.media);
  }
}
