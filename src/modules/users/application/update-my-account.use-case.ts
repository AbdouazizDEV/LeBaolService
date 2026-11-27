import { Inject, Injectable } from '@nestjs/common';
import { MediaKind } from '../../../common/constants/media-kind.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import { AUTH_POLICY, type AuthPolicy } from '../../auth/application/auth-policy.js';
import { resolveAccountLocale, type PublicUser } from '../../auth/application/auth.mapper.js';
import { assertPersonName } from '../../auth/domain/auth-normalizer.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  MEDIA_ASSET_REPOSITORY,
  type MediaAssetRepository,
} from '../../media/domain/media-asset.js';
import { accountNotFound, photoMediaInvalid } from '../domain/users.errors.js';
import { toAccountProfile } from './account-profile.mapper.js';

export interface UpdateMyAccountCommand {
  userId: string;
  firstName?: string;
  lastName?: string;
  locale?: string;
  photoMediaId?: string | null;
}

@Injectable()
export class UpdateMyAccountUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(MEDIA_ASSET_REPOSITORY) private readonly media: MediaAssetRepository,
    @Inject(AUTH_POLICY) private readonly authPolicy: AuthPolicy,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(command: UpdateMyAccountCommand): Promise<PublicUser> {
    const user = await this.users.findById(command.userId);
    if (!user || user.deletedAt) {
      throw accountNotFound();
    }

    if (command.firstName !== undefined) {
      user.firstName = assertPersonName('firstName', command.firstName);
    }
    if (command.lastName !== undefined) {
      user.lastName = assertPersonName('lastName', command.lastName);
    }
    if (command.locale !== undefined) {
      user.locale = resolveAccountLocale(command.locale, this.authPolicy);
    }
    if (command.photoMediaId !== undefined) {
      user.photoMediaId = await this.resolvePhotoMediaId(command.userId, command.photoMediaId);
    }

    user.updatedAt = this.clock.now();
    await this.users.update(user);
    return toAccountProfile(user, this.media);
  }

  private async resolvePhotoMediaId(
    userId: string,
    photoMediaId: string | null,
  ): Promise<string | null> {
    if (photoMediaId === null) {
      return null;
    }

    const asset = await this.media.findById(photoMediaId);
    if (!asset || asset.ownerUserId !== userId || asset.kind !== MediaKind.Image) {
      throw photoMediaInvalid();
    }

    return asset.id;
  }
}
