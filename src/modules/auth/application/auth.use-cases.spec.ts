/* eslint-disable @typescript-eslint/require-await -- doubles synchrones des ports async */
import { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import { UserRole } from '../../../common/constants/user-role.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import { AppException } from '../../../shared/domain/app.exception.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import type { PasswordHasher } from '../../../shared/domain/password-hasher.port.js';
import type { SecretDigest } from '../../../shared/domain/secret-digest.port.js';
import type { SmsSender, SmsMessage } from '../../../shared/domain/sms-sender.port.js';
import type { UnitOfWork } from '../../../shared/domain/unit-of-work.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import type { Translator } from '../../../shared/i18n/translator.port.js';
import type { AuthSession, SessionRepository } from '../domain/auth-session.js';
import type { OtpChallenge, OtpChallengeRepository } from '../domain/otp-challenge.js';
import type { OtpCodeGenerator } from '../domain/otp-code-generator.port.js';
import type { TokenIssuer } from '../domain/token-issuer.port.js';
import type { User, UserRepository } from '../domain/user.js';
import { phoneAlreadyRegistered } from '../domain/auth.errors.js';
import { AdminLoginUseCase } from './admin-login.use-case.js';
import type { AuthPolicy } from './auth-policy.js';
import { ChangePasswordUseCase } from './change-password.use-case.js';
import { ForgotPasswordUseCase } from './forgot-password.use-case.js';
import { IssueSession } from './issue-session.js';
import { LoginUseCase } from './login.use-case.js';
import { OtpIssuer } from './otp-issuer.js';
import { RefreshSessionUseCase } from './refresh-session.use-case.js';
import { RegisterAccountUseCase } from './register-account.use-case.js';
import { ResendOtpUseCase } from './resend-otp.use-case.js';
import { ResetPasswordUseCase } from './reset-password.use-case.js';
import { VerifyOtpUseCase } from './verify-otp.use-case.js';

const policy: AuthPolicy = {
  accessTtlSeconds: 900,
  refreshTtlSeconds: 3600,
  otpTtlSeconds: 300,
  otpMaxAttempts: 2,
  otpCodeLength: 6,
  passwordMinLength: 8,
  passwordMaxLength: 72,
  defaultLocale: 'fr',
  supportedLocales: ['fr', 'en', 'wo'],
  appName: 'Le Baol Service',
};

class FakeClock implements Clock {
  current = new Date('2026-11-24T00:00:00.000Z');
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

class FakePasswords implements PasswordHasher {
  readonly checked: Array<string | undefined> = [];
  async hash(password: string): Promise<string> {
    return `hash:${password}`;
  }
  async verify(password: string, passwordHash: string | undefined): Promise<boolean> {
    this.checked.push(passwordHash);
    return passwordHash === `hash:${password}`;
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

class MemoryUsers implements UserRepository {
  readonly rows = new Map<string, User>();
  async findById(id: string): Promise<User | null> {
    return copy(this.rows.get(id));
  }
  async findByPhone(phone: string): Promise<User | null> {
    return copy([...this.rows.values()].find((user) => user.phone === phone));
  }
  async findByEmail(email: string): Promise<User | null> {
    return copy([...this.rows.values()].find((user) => user.email === email));
  }
  async insert(user: User): Promise<void> {
    if ([...this.rows.values()].some((row) => row.phone === user.phone)) {
      throw phoneAlreadyRegistered();
    }
    this.rows.set(user.id, { ...user });
  }
  async update(user: User): Promise<void> {
    this.rows.set(user.id, { ...user });
  }
}

class MemorySessions implements SessionRepository {
  readonly rows = new Map<string, AuthSession>();
  async findById(id: string): Promise<AuthSession | null> {
    return copy(this.rows.get(id));
  }
  async lockById(id: string): Promise<AuthSession | null> {
    return this.findById(id);
  }
  async listActiveByUserId(userId: string, now: Date): Promise<AuthSession[]> {
    return [...this.rows.values()]
      .filter(
        (session) => session.userId === userId && !session.revokedAt && session.expiresAt > now,
      )
      .map((session) => ({ ...session }));
  }
  async insert(session: AuthSession): Promise<void> {
    this.rows.set(session.id, { ...session });
  }
  async markReplaced(
    sessionId: string,
    replacedBySessionId: string,
    revokedAt: Date,
  ): Promise<void> {
    const session = this.rows.get(sessionId);
    if (!session) {
      return;
    }
    session.revokedAt = revokedAt;
    session.replacedBySessionId = replacedBySessionId;
    session.lastUsedAt = revokedAt;
  }
  async revoke(sessionId: string, revokedAt: Date): Promise<void> {
    const session = this.rows.get(sessionId);
    if (session) {
      session.revokedAt = revokedAt;
    }
  }
  async revokeAllForUser(userId: string, revokedAt: Date): Promise<void> {
    for (const session of this.rows.values()) {
      if (session.userId === userId && !session.revokedAt) {
        session.revokedAt = revokedAt;
      }
    }
  }
  async revokeAllExcept(userId: string, sessionId: string, revokedAt: Date): Promise<void> {
    for (const session of this.rows.values()) {
      if (session.userId === userId && session.id !== sessionId && !session.revokedAt) {
        session.revokedAt = revokedAt;
      }
    }
  }
  async revokeFamily(familyId: string, revokedAt: Date): Promise<void> {
    for (const session of this.rows.values()) {
      if (session.familyId === familyId && !session.revokedAt) {
        session.revokedAt = revokedAt;
      }
    }
  }
}

class MemoryOtps implements OtpChallengeRepository {
  readonly rows = new Map<string, OtpChallenge>();
  async findLatestOpen(
    userId: string,
    purpose: OtpChallenge['purpose'],
  ): Promise<OtpChallenge | null> {
    const open = [...this.rows.values()]
      .filter((row) => row.userId === userId && row.purpose === purpose && !row.consumedAt)
      .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime());
    return copy(open[0]);
  }
  async insert(challenge: OtpChallenge): Promise<void> {
    this.rows.set(challenge.id, { ...challenge });
  }
  async update(challenge: OtpChallenge): Promise<void> {
    this.rows.set(challenge.id, { ...challenge });
  }
  async consumeOpen(
    userId: string,
    purpose: OtpChallenge['purpose'],
    consumedAt: Date,
  ): Promise<void> {
    for (const row of this.rows.values()) {
      if (row.userId === userId && row.purpose === purpose && !row.consumedAt) {
        row.consumedAt = consumedAt;
      }
    }
  }
}

class FixedCodes implements OtpCodeGenerator {
  next = '123456';
  generate(): string {
    return this.next;
  }
}

class FakeTokens implements TokenIssuer {
  async signAccess(payload: { userId: string; sessionId: string }): Promise<string> {
    return `access.${payload.userId}.${payload.sessionId}`;
  }
  async signRefresh(payload: {
    userId: string;
    sessionId: string;
    familyId: string;
  }): Promise<string> {
    return `refresh.${payload.userId}.${payload.sessionId}.${payload.familyId}`;
  }
  async verifyAccess(token: string) {
    const [, userId, sessionId] = token.split('.');
    if (!userId || !sessionId) {
      throw new Error('access');
    }
    return { userId, sessionId };
  }
  async verifyRefresh(token: string) {
    const [, userId, sessionId, familyId] = token.split('.');
    if (!userId || !sessionId || !familyId) {
      throw new Error('refresh');
    }
    return { userId, sessionId, familyId };
  }
}

function copy<T>(value: T | undefined): T | null {
  return value ? { ...value } : null;
}

function codeOf(message: SmsMessage): string {
  const parsed = JSON.parse(message.body) as { params: { code: string } };
  return parsed.params.code;
}

function failSms(): SmsMessage {
  throw new Error('SMS absent');
}

describe('Auth use cases', () => {
  const clock = new FakeClock();
  const users = new MemoryUsers();
  const sessions = new MemorySessions();
  const otps = new MemoryOtps();
  const passwords = new FakePasswords();
  const digest = new FakeDigest();
  const sms = new FakeSms();
  const codes = new FixedCodes();
  const tokens = new FakeTokens();
  const work = new ImmediateWork();
  const ids = new SequenceIds();
  const translator = new FakeTranslator();
  const otpIssuer = new OtpIssuer(policy, codes, digest, ids, clock, otps, sms, translator, work);
  const issueSession = new IssueSession(policy, ids, clock, tokens, digest, sessions);
  const register = new RegisterAccountUseCase(
    policy,
    users,
    otps,
    passwords,
    ids,
    clock,
    work,
    otpIssuer,
  );
  const verify = new VerifyOtpUseCase(policy, users, otps, digest, clock, work);
  const resend = new ResendOtpUseCase(users, otpIssuer);
  const login = new LoginUseCase(users, passwords, issueSession);
  const adminLogin = new AdminLoginUseCase(users, passwords, issueSession);
  const refresh = new RefreshSessionUseCase(
    tokens,
    sessions,
    users,
    digest,
    clock,
    work,
    issueSession,
  );
  const forgot = new ForgotPasswordUseCase(users, otpIssuer);
  const reset = new ResetPasswordUseCase(
    policy,
    users,
    otps,
    sessions,
    digest,
    passwords,
    clock,
    work,
  );
  const change = new ChangePasswordUseCase(policy, users, sessions, passwords, clock, work);
  const client = { userAgent: 'BaolApp/1.0', ipAddress: '127.0.0.1' };

  async function registerEmployer(phone = '+221771234567') {
    sms.sent.length = 0;
    return register.execute({
      role: UserRole.Employer,
      phone,
      password: 'Maison-Baol-2026',
      firstName: 'Awa',
      lastName: 'Diop',
    });
  }

  it('registers a pending employer and sends the OTP by SMS', async () => {
    const created = await registerEmployer();
    expect(created.status).toBe(UserStatus.Pending);
    expect(codeOf(sms.sent[0] ?? failSms())).toBe('123456');
    expect(sms.sent[0]?.to).toBe('+221771234567');
  });

  it('rejects a phone that is already registered', async () => {
    await expect(registerEmployer()).rejects.toBeInstanceOf(AppException);
  });

  it('activates the account when the OTP is valid', async () => {
    const activated = await verify.execute({ phone: '+221771234567', code: '123456' });
    expect(activated.status).toBe(UserStatus.Active);
  });

  it('rejects an expired OTP', async () => {
    await registerEmployer('+221771111111');
    clock.current = new Date('2026-11-24T00:10:00.000Z');
    await expect(verify.execute({ phone: '+221771111111', code: '123456' })).rejects.toMatchObject({
      code: 'OTP_EXPIRED',
    });
    clock.current = new Date('2026-11-24T00:00:00.000Z');
  });

  it('locks the OTP after the configured number of attempts', async () => {
    await registerEmployer('+221772222222');
    await expect(verify.execute({ phone: '+221772222222', code: '000000' })).rejects.toMatchObject({
      code: 'OTP_INVALID',
    });
    await expect(verify.execute({ phone: '+221772222222', code: '000000' })).rejects.toMatchObject({
      code: 'OTP_MAX_ATTEMPTS',
    });
  });

  it('does not reveal an unknown phone when resending', async () => {
    sms.sent.length = 0;
    await expect(
      resend.execute({ phone: '+221770000000', purpose: OtpPurpose.Registration }),
    ).resolves.toEqual({ accepted: true });
    expect(sms.sent).toHaveLength(0);
  });

  it('checks a password even when the phone is unknown', async () => {
    passwords.checked.length = 0;
    await expect(
      login.execute({ phone: '+221779999999', password: 'Maison-Baol-2026', client }),
    ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    expect(passwords.checked).toEqual([undefined]);
  });

  it('issues tokens for an active employer and rotates them', async () => {
    const created = await login.execute({
      phone: '+221771234567',
      password: 'Maison-Baol-2026',
      client,
    });
    const rotated = await refresh.execute({ refreshToken: created.refreshToken, client });
    expect(rotated.refreshToken).not.toBe(created.refreshToken);

    await expect(
      refresh.execute({ refreshToken: created.refreshToken, client }),
    ).rejects.toMatchObject({
      code: 'REFRESH_REUSED',
    });
    expect([...sessions.rows.values()].every((session) => session.revokedAt)).toBe(true);
  });

  it('refuses the mobile login for a back-office account', async () => {
    const now = clock.now();
    await users.insert({
      id: '00000000-0000-4000-8000-000000000099',
      role: UserRole.SuperAdmin,
      status: UserStatus.Active,
      phone: '+221700000000',
      email: 'tech@baol.sn',
      passwordHash: 'hash:Maison-Baol-2026',
      firstName: 'Super',
      lastName: 'Admin',
      locale: 'fr',
      photoMediaId: null,
      phoneVerifiedAt: now,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    });

    await expect(
      login.execute({ phone: '+221700000000', password: 'Maison-Baol-2026', client }),
    ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    const tokensIssued = await adminLogin.execute({
      email: 'TECH@baol.sn',
      password: 'Maison-Baol-2026',
      client,
    });
    expect(tokensIssued.user.role).toBe(UserRole.SuperAdmin);
  });

  it('resets the password with an OTP and revokes the sessions', async () => {
    sms.sent.length = 0;
    await forgot.execute({ phone: '+221771234567' });
    const code = codeOf(sms.sent.at(-1)!);
    await reset.execute({ phone: '+221771234567', code, newPassword: 'Maison-Baol-2027' });
    await expect(
      login.execute({ phone: '+221771234567', password: 'Maison-Baol-2026', client }),
    ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    const signedIn = await login.execute({
      phone: '+221771234567',
      password: 'Maison-Baol-2027',
      client,
    });
    await change.execute({
      userId: signedIn.user.id,
      sessionId: signedIn.accessToken.split('.')[2] ?? '',
      currentPassword: 'Maison-Baol-2027',
      newPassword: 'Maison-Baol-2028',
    });
  });
});
