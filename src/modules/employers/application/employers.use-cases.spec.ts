/* eslint-disable @typescript-eslint/require-await -- doubles synchrones des ports async */
import { UserRole } from '../../../common/constants/user-role.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import type { User, UserRepository } from '../../auth/domain/user.js';
import type {
  EmployerFavorite,
  EmployerFavoriteRepository,
  FavoritePage,
} from '../domain/employer-favorite.js';
import type { EmployerProfile, EmployerProfileRepository } from '../domain/employer-profile.js';
import { AddFavoriteUseCase } from './add-favorite.use-case.js';
import { CreateEmployerProfileUseCase } from './create-employer-profile.use-case.js';
import type { EmployersPolicy } from './employers-policy.js';
import { GetEmployerByIdUseCase } from './get-employer-by-id.use-case.js';
import { GetEmployerDashboardUseCase } from './get-employer-dashboard.use-case.js';
import { GetMyEmployerProfileUseCase } from './get-my-employer-profile.use-case.js';
import { ListFavoritesUseCase } from './list-favorites.use-case.js';
import { RemoveFavoriteUseCase } from './remove-favorite.use-case.js';
import { UpdateEmployerProfileUseCase } from './update-employer-profile.use-case.js';

const policy: EmployersPolicy = {
  householdSizeMax: 20,
  notesMaxLength: 1000,
  paginationDefaultLimit: 20,
  paginationMaxLimit: 100,
  supportedLocales: ['fr', 'en', 'wo'],
};

class FakeClock implements Clock {
  current = new Date('2026-11-26T11:00:00.000Z');
  now(): Date {
    return this.current;
  }
}

class SequenceIds implements UuidGenerator {
  private n = 0;
  next(): string {
    this.n += 1;
    return `00000000-0000-4000-8000-${String(this.n).padStart(12, '0')}`;
  }
}

class MemoryProfiles implements EmployerProfileRepository {
  readonly rows = new Map<string, EmployerProfile>();
  async findByUserId(userId: string): Promise<EmployerProfile | null> {
    const row = [...this.rows.values()].find((profile) => profile.userId === userId);
    return row ? { ...row, preferredLanguages: [...row.preferredLanguages] } : null;
  }
  async insert(profile: EmployerProfile): Promise<void> {
    this.rows.set(profile.id, {
      ...profile,
      preferredLanguages: [...profile.preferredLanguages],
    });
  }
  async update(profile: EmployerProfile): Promise<void> {
    this.rows.set(profile.id, {
      ...profile,
      preferredLanguages: [...profile.preferredLanguages],
    });
  }
}

class MemoryFavorites implements EmployerFavoriteRepository {
  readonly rows: EmployerFavorite[] = [];
  async countByEmployer(employerUserId: string): Promise<number> {
    return this.rows.filter((row) => row.employerUserId === employerUserId).length;
  }
  async findPair(employerUserId: string, employeeUserId: string): Promise<EmployerFavorite | null> {
    return (
      this.rows.find(
        (row) => row.employerUserId === employerUserId && row.employeeUserId === employeeUserId,
      ) ?? null
    );
  }
  async listByEmployer(
    employerUserId: string,
    offset: number,
    limit: number,
  ): Promise<FavoritePage> {
    const items = this.rows
      .filter((row) => row.employerUserId === employerUserId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return { items: items.slice(offset, offset + limit), total: items.length };
  }
  async insert(favorite: EmployerFavorite): Promise<void> {
    this.rows.push({ ...favorite });
  }
  async deletePair(employerUserId: string, employeeUserId: string): Promise<boolean> {
    const index = this.rows.findIndex(
      (row) => row.employerUserId === employerUserId && row.employeeUserId === employeeUserId,
    );
    if (index < 0) {
      return false;
    }
    this.rows.splice(index, 1);
    return true;
  }
}

class MemoryUsers implements UserRepository {
  readonly rows = new Map<string, User>();
  async findById(id: string): Promise<User | null> {
    const row = this.rows.get(id);
    return row ? { ...row } : null;
  }
  async findByPhone(): Promise<User | null> {
    return null;
  }
  async findByEmail(): Promise<User | null> {
    return null;
  }
  async insert(user: User): Promise<void> {
    this.rows.set(user.id, { ...user });
  }
  async update(user: User): Promise<void> {
    this.rows.set(user.id, { ...user });
  }
}

describe('Employers use-cases', () => {
  const clock = new FakeClock();
  const uuids = new SequenceIds();
  const profiles = new MemoryProfiles();
  const favorites = new MemoryFavorites();
  const users = new MemoryUsers();
  const employerId = '00000000-0000-4000-8000-000000000201';
  const employeeId = '00000000-0000-4000-8000-000000000202';

  beforeEach(async () => {
    profiles.rows.clear();
    favorites.rows.length = 0;
    users.rows.clear();
    await users.insert({
      id: employerId,
      role: UserRole.Employer,
      status: UserStatus.Active,
      phone: '+221771111111',
      email: null,
      passwordHash: 'hash',
      firstName: 'Awa',
      lastName: 'Diop',
      locale: 'fr',
      photoMediaId: null,
      phoneVerifiedAt: clock.now(),
      deletedAt: null,
      createdAt: clock.now(),
      updatedAt: clock.now(),
    });
    await users.insert({
      id: employeeId,
      role: UserRole.Employee,
      status: UserStatus.Active,
      phone: '+221772222222',
      email: null,
      passwordHash: 'hash',
      firstName: 'Moussa',
      lastName: 'Ndiaye',
      locale: 'fr',
      photoMediaId: null,
      phoneVerifiedAt: clock.now(),
      deletedAt: null,
      createdAt: clock.now(),
      updatedAt: clock.now(),
    });
  });

  it('creates, reads and updates an employer profile', async () => {
    const create = new CreateEmployerProfileUseCase(profiles, policy, clock, uuids);
    const get = new GetMyEmployerProfileUseCase(profiles);
    const update = new UpdateEmployerProfileUseCase(profiles, policy, clock);

    const created = await create.execute({
      userId: employerId,
      city: 'Dakar',
      district: 'Sacré-Cœur',
      preferredLanguages: ['fr', 'wo'],
      householdSize: 3,
    });
    expect(created.city).toBe('Dakar');
    expect(created.preferredLanguages).toEqual(['fr', 'wo']);

    const loaded = await get.execute(employerId);
    expect(loaded.id).toBe(created.id);

    const patched = await update.execute({ userId: employerId, city: 'Thiès' });
    expect(patched.city).toBe('Thiès');
  });

  it('manages favorites and dashboard counts', async () => {
    const add = new AddFavoriteUseCase(users, favorites, clock, uuids);
    const list = new ListFavoritesUseCase(favorites, users, policy);
    const remove = new RemoveFavoriteUseCase(favorites);
    const dashboard = new GetEmployerDashboardUseCase(profiles, favorites);

    await add.execute({ employerUserId: employerId, employeeUserId: employeeId });
    const page = await list.execute({ employerUserId: employerId });
    expect(page.items).toHaveLength(1);
    expect(page.items[0]?.employeeId).toBe(employeeId);
    expect(JSON.stringify(page)).not.toContain('+221772222222');

    const board = await dashboard.execute(employerId);
    expect(board.profileComplete).toBe(false);
    expect(board.favoritesCount).toBe(1);
    expect(board.subscription).toBeNull();

    await remove.execute({ employerUserId: employerId, employeeUserId: employeeId });
    expect(await favorites.countByEmployer(employerId)).toBe(0);
  });

  it('returns employer details for admin lookup', async () => {
    const create = new CreateEmployerProfileUseCase(profiles, policy, clock, uuids);
    await create.execute({ userId: employerId, city: 'Dakar' });
    const media = {
      async insert(): Promise<void> {},
      async findById(): Promise<null> {
        return null;
      },
      async listByOwner(): Promise<[]> {
        return [];
      },
      async delete(): Promise<void> {},
    };
    const adminGet = new GetEmployerByIdUseCase(users, profiles, media);
    const view = await adminGet.execute(employerId);
    expect(view.user.role).toBe(UserRole.Employer);
    expect(view.profile?.city).toBe('Dakar');
  });
});
