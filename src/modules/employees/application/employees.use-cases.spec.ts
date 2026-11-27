/* eslint-disable @typescript-eslint/require-await -- doubles synchrones des ports async */
import { AvailabilityStatus } from '../../../common/constants/availability-status.js';
import { UserRole } from '../../../common/constants/user-role.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import { VerificationStatus } from '../../../common/constants/verification-status.js';
import type { User, UserRepository } from '../../auth/domain/user.js';
import type { MediaAsset, MediaAssetRepository } from '../../media/domain/media-asset.js';
import type { EmployeeProfile, EmployeeProfileRepository } from '../domain/employee-profile.js';
import { CreateEmployeeProfileUseCase } from './create-employee-profile.use-case.js';
import type { EmployeesPolicy } from './employees-policy.js';
import { GetEmployeeDashboardUseCase } from './get-employee-dashboard.use-case.js';
import { GetMyEarningsUseCase } from './get-my-earnings.use-case.js';
import { GetMyEmployeeProfileUseCase } from './get-my-employee-profile.use-case.js';
import { GetPublicEmployeeUseCase } from './get-public-employee.use-case.js';
import { ListEmployeeReviewsUseCase } from './list-employee-reviews.use-case.js';
import { ReplaceSkillsUseCase } from './replace-skills.use-case.js';
import { ReplaceZonesUseCase } from './replace-zones.use-case.js';
import { UpdateAvailabilityUseCase } from './update-availability.use-case.js';
import { UpdateEmployeeProfileUseCase } from './update-employee-profile.use-case.js';

const policy: EmployeesPolicy = {
  defaultCurrency: 'XOF',
  bioMaxLength: 2000,
  yearsExperienceMax: 50,
  jobCategoryMaxLength: 64,
  skillCodeMaxLength: 64,
  zoneCodeMaxLength: 64,
  skillsMaxCount: 30,
  zonesMaxCount: 30,
  scheduleSlotsMax: 21,
  paginationDefaultLimit: 20,
  paginationMaxLimit: 100,
  supportedLocales: ['fr', 'en', 'wo'],
};

class FakeClock {
  now(): Date {
    return new Date('2026-11-27T01:10:00.000Z');
  }
}

class SequenceIds {
  private n = 0;
  next(): string {
    this.n += 1;
    return `00000000-0000-4000-8000-${this.n.toString().padStart(12, '0')}`;
  }
}

class MemoryProfiles implements EmployeeProfileRepository {
  rows = new Map<string, EmployeeProfile>();

  async findByUserId(userId: string): Promise<EmployeeProfile | null> {
    return [...this.rows.values()].find((row) => row.userId === userId) ?? null;
  }

  async findById(id: string): Promise<EmployeeProfile | null> {
    return this.rows.get(id) ?? null;
  }

  async insert(profile: EmployeeProfile): Promise<void> {
    this.rows.set(profile.id, {
      ...profile,
      preferredLanguages: [...profile.preferredLanguages],
      availabilitySchedule: profile.availabilitySchedule.map((slot) => ({ ...slot })),
      skills: [...profile.skills],
      zones: [...profile.zones],
    });
  }

  async update(profile: EmployeeProfile): Promise<void> {
    await this.insert(profile);
  }

  async replaceSkills(profileId: string, skills: string[]): Promise<void> {
    const row = this.rows.get(profileId);
    if (row) {
      row.skills = [...skills];
    }
  }

  async replaceZones(profileId: string, zones: string[]): Promise<void> {
    const row = this.rows.get(profileId);
    if (row) {
      row.zones = [...zones];
    }
  }
}

class MemoryUsers implements UserRepository {
  rows = new Map<string, User>();
  async findById(id: string): Promise<User | null> {
    return this.rows.get(id) ?? null;
  }
  async findByPhone(): Promise<User | null> {
    return null;
  }
  async findByEmail(): Promise<User | null> {
    return null;
  }
  async insert(): Promise<void> {}
  async update(user: User): Promise<void> {
    this.rows.set(user.id, { ...user });
  }
}

class MemoryMedia implements MediaAssetRepository {
  async insert(): Promise<void> {}
  async findById(): Promise<MediaAsset | null> {
    return null;
  }
  async listByOwner(): Promise<MediaAsset[]> {
    return [];
  }
  async delete(): Promise<void> {}
}

describe('Employees use-cases', () => {
  const clock = new FakeClock();
  const uuids = new SequenceIds();
  const profiles = new MemoryProfiles();
  const users = new MemoryUsers();
  const media = new MemoryMedia();
  const employeeId = '00000000-0000-4000-8000-000000000200';

  beforeEach(() => {
    profiles.rows.clear();
    users.rows.clear();
    users.rows.set(employeeId, {
      id: employeeId,
      role: UserRole.Employee,
      status: UserStatus.Active,
      phone: '+2217762556949',
      email: null,
      locale: 'fr',
      firstName: 'Fatou',
      lastName: 'Ndiaye',
      photoMediaId: null,
      passwordHash: 'hash',
      phoneVerifiedAt: clock.now(),
      createdAt: clock.now(),
      updatedAt: clock.now(),
      deletedAt: null,
    });
  });

  it('creates, updates profile, availability, skills and zones', async () => {
    const create = new CreateEmployeeProfileUseCase(profiles, policy, clock, uuids);
    const get = new GetMyEmployeeProfileUseCase(profiles);
    const update = new UpdateEmployeeProfileUseCase(profiles, policy, clock);
    const availability = new UpdateAvailabilityUseCase(profiles, policy, clock);
    const skills = new ReplaceSkillsUseCase(profiles, policy, clock);
    const zones = new ReplaceZonesUseCase(profiles, policy, clock);
    const dashboard = new GetEmployeeDashboardUseCase(profiles);

    const created = await create.execute({
      userId: employeeId,
      jobCategory: 'menage',
      yearsOfExperience: 3,
      expectedSalaryAmount: 150000,
      preferredLanguages: ['fr', 'wo'],
    });
    expect(created.jobCategory).toBe('menage');
    expect(created.verificationStatus).toBe(VerificationStatus.Pending);

    const loaded = await get.execute(employeeId);
    expect(loaded.expectedSalaryAmount).toBe(150000);

    const patched = await update.execute({
      userId: employeeId,
      yearsOfExperience: 4,
      bio: 'Aide ménagère',
    });
    expect(patched.yearsOfExperience).toBe(4);
    expect(patched.bio).toBe('Aide ménagère');

    const avail = await availability.execute({
      userId: employeeId,
      status: AvailabilityStatus.Busy,
      schedule: [{ dayOfWeek: 1, startTime: '08:00', endTime: '17:00' }],
    });
    expect(avail.availabilityStatus).toBe(AvailabilityStatus.Busy);
    expect(avail.availabilitySchedule).toHaveLength(1);

    const withSkills = await skills.execute({
      userId: employeeId,
      skills: ['menage', 'repassage'],
    });
    expect(withSkills.skills).toEqual(['menage', 'repassage']);

    const withZones = await zones.execute({
      userId: employeeId,
      zones: ['dakar-plateau'],
    });
    expect(withZones.zones).toEqual(['dakar-plateau']);

    const board = await dashboard.execute(employeeId);
    expect(board.profileComplete).toBe(true);
    expect(board.proposals.pending).toBe(0);
  });

  it('hides unverified employees from public fiche and returns empty earnings/reviews', async () => {
    const create = new CreateEmployeeProfileUseCase(profiles, policy, clock, uuids);
    await create.execute({
      userId: employeeId,
      jobCategory: 'menage',
      yearsOfExperience: 2,
      expectedSalaryAmount: 120000,
    });
    const publicGet = new GetPublicEmployeeUseCase(users, profiles, media);
    await expect(publicGet.execute(employeeId)).rejects.toMatchObject({
      code: 'EMPLOYEE_NOT_FOUND',
    });

    const row = [...profiles.rows.values()][0];
    row.verificationStatus = VerificationStatus.Approved;
    row.verifiedBadge = true;
    await profiles.update(row);

    const card = await publicGet.execute(employeeId);
    expect(card.employeeId).toBe(employeeId);
    expect(card).not.toHaveProperty('phone');
    expect(JSON.stringify(card)).not.toContain('+2217762556949');

    const earnings = await new GetMyEarningsUseCase(policy).execute({ userId: employeeId });
    expect(earnings.items).toEqual([]);
    expect(earnings.totalReceivedAmount).toBe(0);

    const reviews = await new ListEmployeeReviewsUseCase(users, profiles, policy).execute({
      employeeUserId: employeeId,
    });
    expect(reviews.items).toEqual([]);
  });
});
