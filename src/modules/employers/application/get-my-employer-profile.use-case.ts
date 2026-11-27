import { Inject, Injectable } from '@nestjs/common';
import {
  EMPLOYER_PROFILE_REPOSITORY,
  type EmployerProfileRepository,
} from '../domain/employer-profile.js';
import { profileNotFound } from '../domain/employers.errors.js';
import { toEmployerProfileView, type EmployerProfileView } from './employer-profile.mapper.js';

@Injectable()
export class GetMyEmployerProfileUseCase {
  constructor(
    @Inject(EMPLOYER_PROFILE_REPOSITORY) private readonly profiles: EmployerProfileRepository,
  ) {}

  async execute(userId: string): Promise<EmployerProfileView> {
    const profile = await this.profiles.findByUserId(userId);
    if (!profile) {
      throw profileNotFound();
    }
    return toEmployerProfileView(profile);
  }
}
