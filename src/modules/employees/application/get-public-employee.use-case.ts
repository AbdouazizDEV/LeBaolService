import { Inject, Injectable } from '@nestjs/common';
import { UserRole } from '../../../common/constants/user-role.js';
import { VerificationStatus } from '../../../common/constants/verification-status.js';
import { USER_REPOSITORY, type UserRepository } from '../../auth/domain/user.js';
import {
  MEDIA_ASSET_REPOSITORY,
  type MediaAssetRepository,
} from '../../media/domain/media-asset.js';
import {
  EMPLOYEE_PROFILE_REPOSITORY,
  type AvailabilitySlot,
  type EmployeeProfileRepository,
} from '../domain/employee-profile.js';
import { employeeNotFound } from '../domain/employees.errors.js';

export interface PublicEmployeeView {
  employeeId: string;
  firstName: string;
  lastName: string;
  locale: string;
  photoMediaId: string | null;
  photoUrl: string | null;
  jobCategory: string;
  yearsOfExperience: number;
  expectedSalaryAmount: number;
  currency: string;
  bio: string | null;
  preferredLanguages: string[];
  availabilityStatus: string;
  availabilitySchedule: AvailabilitySlot[];
  skills: string[];
  zones: string[];
  verifiedBadge: boolean;
  ratings: {
    average: number | null;
    count: number;
  };
}

@Injectable()
export class GetPublicEmployeeUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(EMPLOYEE_PROFILE_REPOSITORY) private readonly profiles: EmployeeProfileRepository,
    @Inject(MEDIA_ASSET_REPOSITORY) private readonly media: MediaAssetRepository,
  ) {}

  async execute(employeeUserId: string): Promise<PublicEmployeeView> {
    const user = await this.users.findById(employeeUserId);
    if (!user || user.deletedAt || user.role !== UserRole.Employee) {
      throw employeeNotFound();
    }

    const profile = await this.profiles.findByUserId(employeeUserId);
    if (!profile || profile.verificationStatus !== VerificationStatus.Approved) {
      throw employeeNotFound();
    }

    let photoUrl: string | null = null;
    if (user.photoMediaId) {
      const asset = await this.media.findById(user.photoMediaId);
      if (asset && asset.ownerUserId === user.id) {
        photoUrl = asset.url;
      }
    }

    return {
      employeeId: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      locale: user.locale,
      photoMediaId: user.photoMediaId,
      photoUrl,
      jobCategory: profile.jobCategory,
      yearsOfExperience: profile.yearsOfExperience,
      expectedSalaryAmount: profile.expectedSalaryAmount,
      currency: profile.currency,
      bio: profile.bio,
      preferredLanguages: [...profile.preferredLanguages],
      availabilityStatus: profile.availabilityStatus,
      availabilitySchedule: profile.availabilitySchedule.map((slot) => ({ ...slot })),
      skills: [...profile.skills],
      zones: [...profile.zones],
      verifiedBadge: profile.verifiedBadge,
      ratings: {
        average: null,
        count: 0,
      },
    };
  }
}
