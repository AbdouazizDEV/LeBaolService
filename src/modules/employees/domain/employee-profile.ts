import type { AvailabilityStatus } from '../../../common/constants/availability-status.js';
import type { VerificationStatus } from '../../../common/constants/verification-status.js';

export interface AvailabilitySlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface EmployeeProfile {
  id: string;
  userId: string;
  jobCategory: string;
  yearsOfExperience: number;
  expectedSalaryAmount: number;
  currency: string;
  bio: string | null;
  preferredLanguages: string[];
  availabilityStatus: AvailabilityStatus;
  availabilitySchedule: AvailabilitySlot[];
  verificationStatus: VerificationStatus;
  verifiedBadge: boolean;
  skills: string[];
  zones: string[];
  createdAt: Date;
  updatedAt: Date;
}

export const EMPLOYEE_PROFILE_REPOSITORY = Symbol('EMPLOYEE_PROFILE_REPOSITORY');

export interface EmployeeProfileRepository {
  findByUserId(userId: string): Promise<EmployeeProfile | null>;
  findById(id: string): Promise<EmployeeProfile | null>;
  insert(profile: EmployeeProfile): Promise<void>;
  update(profile: EmployeeProfile): Promise<void>;
  replaceSkills(profileId: string, skills: string[]): Promise<void>;
  replaceZones(profileId: string, zones: string[]): Promise<void>;
}
