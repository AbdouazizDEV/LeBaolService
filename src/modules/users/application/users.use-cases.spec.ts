/* eslint-disable @typescript-eslint/require-await -- doubles synchrones des ports async */
import { AccountDeletionStatus } from '../../../common/constants/account-deletion-status.js';
import { ConsentType } from '../../../common/constants/consent-type.js';
import { DataExportStatus } from '../../../common/constants/data-export-status.js';
import { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import { PhoneChangeStatus } from '../../../common/constants/phone-change-status.js';
import { UserRole } from '../../../common/constants/user-role.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import type { SecretDigest } from '../../../shared/domain/secret-digest.port.js';
import type { SmsMessage, SmsSender } from '../../../shared/domain/sms-sender.port.js';
import type { UnitOfWork } from '../../../shared/domain/unit-of-work.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import type { Translator } from '../../../shared/i18n/translator.port.js';
import type { AuthPolicy } from '../../auth/application/auth-policy.js';
import { OtpIssuer } from '../../auth/application/otp-issuer.js';
import type { AuthSession, SessionRepository } from '../../auth/domain/auth-session.js';
import type { OtpChallenge, OtpChallengeRepository } from '../../auth/domain/otp-challenge.js';
import type { OtpCodeGenerator } from '../../auth/domain/otp-code-generator.port.js';
import type { User, UserRepository } from '../../auth/domain/user.js';
import type {
  AccountDeletionRequest,
  AccountDeletionRequestRepository,
} from '../domain/account-deletion-request.js';
import type {
  DataExportRequest,
  DataExportRequestRepository,
} from '../domain/data-export-request.js';
import type {
  PhoneChangeRequest,
  PhoneChangeRequestRepository,
} from '../domain/phone-change-request.js';
import type { UserConsent, UserConsentRepository } from '../domain/user-consent.js';
import { ConfirmPhoneChangeUseCase } from './confirm-phone-change.use-case.js';
import { GetConsentsUseCase } from './get-consents.use-case.js';
import { GetMyAccountUseCase } from './get-my-account.use-case.js';
import { RequestAccountDeletionUseCase } from './request-account-deletion.use-case.js';
import { RequestDataExportUseCase } from './request-data-export.use-case.js';
import { RequestPhoneChangeUseCase } from './request-phone-change.use-case.js';
import { UpdateConsentsUseCase } from './update-consents.use-case.js';
import { UpdateMyAccountUseCase } from './update-my-account.use-case.js';
import type { UsersPolicy } from './users-policy.js';

const authPolicy: AuthPolicy = {
  accessTtlSeconds: 900,
  refreshTtlSeconds: 3600,
  otpTtlSeconds: 300,
  otpMaxAttempts: 5,
  otpCodeLength: 6,
  passwordMinLength: 8,
  passwordMaxLength: 72,
  defaultLocale: 'fr',
  supportedLocales: ['fr', 'en', 'wo'],
  appName: 'Le Baol Service',
};

const usersPolicy: UsersPolicy = {
  accountDeletionGraceDays: 30,
  dataExportRetentionDays: 7,
  consentPolicyVersion: '1.0.0',
  dataExportFormat: 'json',
  defaultLocale: 'fr',
  supportedLocales: ['fr', 'en', 'wo'],
};

class FakeClock implements Clock {
  current = new Date('2026-11-26T10:00:00.000Z');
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

class FakeDigest implements SecretDigest {
  hash(value: string): string {
    return `digest:${value}`;
  }
  verify(value: string, digest: string): boolean {
    return digest === `digest:${value}`;
  }
}

class FakeSms implements SmsSender {
  readonly sent: SmsMessage[] = [];
  async send(message: SmsMessage): Promise<void> {
    this.sent.push(message);
  }
}

class FakeTranslator implements Translator {
  translate(key: string, locale: string, params?: Record<string, string | number>): string {
    return JSON.stringify({ key, locale, params });
  }
}

class ImmediateWork implements UnitOfWork {
  async run<T>(work: () => Promise<T>): Promise<T> {
    return work();
  }
}

class FixedCodes implements OtpCodeGenerator {
  generate(): string {
    return '654321';
  }
}

class MemoryUsers implements UserRepository {
  readonly rows = new Map<string, User>();
  async findById(id: string): Promise<User | null> {
    const row = this.rows.get(id);
    return row ? { ...row } : null;
  }
  async findByPhone(phone: string): Promise<User | null> {
    const row = [...this.rows.values()].find((user) => user.phone === phone);
    return row ? { ...row } : null;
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

class MemoryOtps implements OtpChallengeRepository {
  readonly rows: OtpChallenge[] = [];
  async findLatestOpen(userId: string, purpose: OtpPurpose): Promise<OtpChallenge | null> {
    return (
      [...this.rows]
        .reverse()
        .find(
          (row) => row.userId === userId && row.purpose === purpose && row.consumedAt === null,
        ) ?? null
    );
  }
  async insert(challenge: OtpChallenge): Promise<void> {
    this.rows.push({ ...challenge });
  }
  async update(challenge: OtpChallenge): Promise<void> {
    const index = this.rows.findIndex((row) => row.id === challenge.id);
    this.rows[index] = { ...challenge };
  }
  async consumeOpen(userId: string, purpose: OtpPurpose, consumedAt: Date): Promise<void> {
    for (const row of this.rows) {
      if (row.userId === userId && row.purpose === purpose && row.consumedAt === null) {
        row.consumedAt = consumedAt;
      }
    }
  }
}

class MemorySessions implements SessionRepository {
  readonly rows: AuthSession[] = [];
  async findById(): Promise<AuthSession | null> {
    return null;
  }
  async lockById(): Promise<AuthSession | null> {
    return null;
  }
  async listActiveByUserId(): Promise<AuthSession[]> {
    return [];
  }
  async insert(): Promise<void> {}
  async markReplaced(): Promise<void> {}
  async revoke(): Promise<void> {}
  async revokeAllForUser(userId: string, revokedAt: Date): Promise<void> {
    for (const row of this.rows) {
      if (row.userId === userId) {
        row.revokedAt = revokedAt;
      }
    }
  }
  async revokeAllExcept(): Promise<void> {}
  async revokeFamily(): Promise<void> {}
}

class MemoryConsents implements UserConsentRepository {
  readonly rows = new Map<string, UserConsent>();
  async listByUserId(userId: string): Promise<UserConsent[]> {
    return [...this.rows.values()]
      .filter((row) => row.userId === userId)
      .map((row) => ({ ...row }));
  }
  async upsert(consent: UserConsent): Promise<void> {
    this.rows.set(`${consent.userId}:${consent.consentType}`, { ...consent });
  }
}

class MemoryPhoneChanges implements PhoneChangeRequestRepository {
  readonly rows: PhoneChangeRequest[] = [];
  async findLatestPending(userId: string, newPhone: string): Promise<PhoneChangeRequest | null> {
    return (
      [...this.rows]
        .reverse()
        .find(
          (row) =>
            row.userId === userId &&
            row.newPhone === newPhone &&
            row.status === PhoneChangeStatus.Pending,
        ) ?? null
    );
  }
  async cancelPendingForUser(userId: string): Promise<void> {
    for (const row of this.rows) {
      if (row.userId === userId && row.status === PhoneChangeStatus.Pending) {
        row.status = PhoneChangeStatus.Cancelled;
      }
    }
  }
  async insert(request: PhoneChangeRequest): Promise<void> {
    this.rows.push({ ...request });
  }
  async update(request: PhoneChangeRequest): Promise<void> {
    const index = this.rows.findIndex((row) => row.id === request.id);
    this.rows[index] = { ...request };
  }
}

class MemoryExports implements DataExportRequestRepository {
  readonly rows: DataExportRequest[] = [];
  async insert(request: DataExportRequest): Promise<void> {
    this.rows.push({ ...request });
  }
}

class MemoryDeletions implements AccountDeletionRequestRepository {
  readonly rows: AccountDeletionRequest[] = [];
  async findOpenByUserId(userId: string): Promise<AccountDeletionRequest | null> {
    return (
      this.rows.find(
        (row) =>
          row.userId === userId &&
          (row.status === AccountDeletionStatus.Requested ||
            row.status === AccountDeletionStatus.Scheduled),
      ) ?? null
    );
  }
  async insert(request: AccountDeletionRequest): Promise<void> {
    this.rows.push({ ...request });
  }
}

describe('Users use-cases', () => {
  const clock = new FakeClock();
  const uuids = new SequenceIds();
  const digest = new FakeDigest();
  const sms = new FakeSms();
  const translator = new FakeTranslator();
  const work = new ImmediateWork();
  const users = new MemoryUsers();
  const otps = new MemoryOtps();
  const sessions = new MemorySessions();
  const consents = new MemoryConsents();
  const phoneChanges = new MemoryPhoneChanges();
  const exports = new MemoryExports();
  const deletions = new MemoryDeletions();
  const otpIssuer = new OtpIssuer(
    authPolicy,
    new FixedCodes(),
    digest,
    uuids,
    clock,
    otps,
    sms,
    translator,
    work,
  );

  const userId = '00000000-0000-4000-8000-000000000100';

  beforeEach(async () => {
    users.rows.clear();
    otps.rows.length = 0;
    sessions.rows.length = 0;
    consents.rows.clear();
    phoneChanges.rows.length = 0;
    exports.rows.length = 0;
    deletions.rows.length = 0;
    sms.sent.length = 0;
    await users.insert({
      id: userId,
      role: UserRole.Employer,
      status: UserStatus.Active,
      phone: '+221771234567',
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
  });

  it('loads and updates the current account', async () => {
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
    const getMe = new GetMyAccountUseCase(users, media);
    const updateMe = new UpdateMyAccountUseCase(users, media, authPolicy, clock);
    const me = await getMe.execute(userId);
    expect(me.firstName).toBe('Awa');
    expect(me.photoUrl).toBeNull();
    const updated = await updateMe.execute({
      userId,
      firstName: 'Astou',
      locale: 'en',
    });
    expect(updated.firstName).toBe('Astou');
    expect(updated.locale).toBe('en');
    expect(updated.photoUrl).toBeNull();
  });

  it('changes the phone after OTP confirmation', async () => {
    const requestChange = new RequestPhoneChangeUseCase(
      users,
      phoneChanges,
      authPolicy,
      clock,
      uuids,
      work,
      otpIssuer,
    );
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
    const confirmChange = new ConfirmPhoneChangeUseCase(
      users,
      phoneChanges,
      otps,
      sessions,
      media,
      authPolicy,
      digest,
      clock,
      work,
    );

    const requested = await requestChange.execute({ userId, newPhone: '+221781112233' });
    expect(requested.accepted).toBe(true);
    expect(sms.sent[0]?.to).toBe('+221781112233');

    const confirmed = await confirmChange.execute({
      userId,
      newPhone: '+221781112233',
      code: '654321',
    });
    expect(confirmed.phone).toBe('+221781112233');
  });

  it('upserts consents and records export/deletion requests', async () => {
    const getConsents = new GetConsentsUseCase(users, consents, usersPolicy);
    const updateConsents = new UpdateConsentsUseCase(
      users,
      consents,
      usersPolicy,
      clock,
      uuids,
      getConsents,
    );
    const exportData = new RequestDataExportUseCase(users, exports, usersPolicy, clock, uuids);
    const deleteAccount = new RequestAccountDeletionUseCase(
      users,
      deletions,
      usersPolicy,
      clock,
      uuids,
    );

    const updated = await updateConsents.execute({
      userId,
      consents: [{ type: ConsentType.MarketingSms, granted: true }],
    });
    expect(updated.items.find((item) => item.type === ConsentType.MarketingSms)?.granted).toBe(
      true,
    );

    const exportRequest = await exportData.execute(userId);
    expect(exportRequest.status).toBe(DataExportStatus.Requested);

    const deletion = await deleteAccount.execute({ userId, reason: 'test' });
    expect(deletion.status).toBe(AccountDeletionStatus.Scheduled);
    await expect(deleteAccount.execute({ userId })).rejects.toMatchObject({
      code: 'DELETION_ALREADY_REQUESTED',
    });
  });
});
