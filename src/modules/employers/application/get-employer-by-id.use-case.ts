import { Inject, Injectable } from '@nestjs/common';
import { UserRole } from '../../../common/constants/user-role.js';
import type { PublicUser } from '../../auth/application/auth.mapper.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  MEDIA_ASSET_REPOSITORY,
  type MediaAssetRepository,
} from '../../media/domain/media-asset.js';
import { toAccountProfile } from '../../users/application/account-profile.mapper.js';
import {
  EMPLOYER_PROFILE_REPOSITORY,
  type EmployerProfileRepository,
} from '../domain/employer-profile.js';
import { employerNotFound } from '../domain/employers.errors.js';
import { toEmployerProfileView, type EmployerProfileView } from './employer-profile.mapper.js';

export interface AdminEmployerView {
  user: PublicUser;
  profile: EmployerProfileView | null;
}

@Injectable()
export class GetEmployerByIdUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(EMPLOYER_PROFILE_REPOSITORY) private readonly profiles: EmployerProfileRepository,
    @Inject(MEDIA_ASSET_REPOSITORY) private readonly media: MediaAssetRepository,
  ) {}

  async execute(employerUserId: string): Promise<AdminEmployerView> {
    const user = await this.users.findById(employerUserId);
    if (!user || user.deletedAt || user.role !== UserRole.Employer) {
      throw employerNotFound();
    }

    const profile = await this.profiles.findByUserId(employerUserId);
    return {
      user: await toAccountProfile(user, this.media),
      profile: profile ? toEmployerProfileView(profile) : null,
    };
  }
}
