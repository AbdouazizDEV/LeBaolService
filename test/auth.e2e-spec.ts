import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { randomInt } from 'node:crypto';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap/configure-app.js';
import { UserRole } from '../src/common/constants/user-role.js';
import { UserStatus } from '../src/common/constants/user-status.js';
import { SuperAdminSeeder } from '../src/modules/auth/infrastructure/super-admin.seeder.js';
import { SMS_SENDER, type SmsMessage } from '../src/shared/domain/sms-sender.port.js';

function httpServerOf(app: INestApplication): App {
  const server: unknown = app.getHttpServer();
  if (typeof server !== 'object' || server === null) {
    throw new Error('Serveur HTTP indisponible');
  }

  return server as App;
}

function phone(): string {
  return `+2217${randomInt(0, 100_000_000).toString().padStart(8, '0')}`;
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Réponse inattendue');
  }

  return value as Record<string, unknown>;
}

function stringField(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== 'string') {
    throw new Error(`Champ ${key} absent`);
  }

  return value;
}

function codeFrom(messages: readonly SmsMessage[], to: string): string {
  const message = [...messages].reverse().find((item) => item.to === to);
  const match = message?.body.match(/\d{6}/);
  if (!match) {
    throw new Error('Code OTP introuvable');
  }

  return match[0];
}

describe('Auth (e2e)', () => {
  let app: NestExpressApplication;
  let sms: { sent: SmsMessage[] };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
    await app.get(DataSource).runMigrations();
    await app.get(SuperAdminSeeder).seed();
    sms = app.get(SMS_SENDER);
  });

  afterAll(async () => {
    await app.close();
  });

  it('documents the 14 auth routes', async () => {
    const response = await request(httpServerOf(app)).get('/api/docs-json').expect(200);
    const document = asRecord(response.body);
    const paths = Object.keys(asRecord(document.paths));
    const authPaths = paths.filter((path) => path.startsWith('/api/v1/auth'));
    expect(authPaths).toHaveLength(14);
    const schemes = asRecord(asRecord(document.components).securitySchemes);
    expect(asRecord(schemes['access-token']).scheme).toBe('bearer');
  });

  it('registers, verifies, signs in, rotates and revokes a session', async () => {
    const employerPhone = phone();
    const password = 'Maison-Baol-2026';

    const registered = await request(httpServerOf(app))
      .post('/api/v1/auth/register/employer')
      .send({ phone: employerPhone, password, firstName: 'Awa', lastName: 'Diop' })
      .expect(201);

    const registeredBody = asRecord(registered.body);
    const registeredData = asRecord(registeredBody.data);
    expect(registeredBody.success).toBe(true);
    expect(registeredData.status).toBe(UserStatus.Pending);
    expect(JSON.stringify(registered.body)).not.toContain(codeFrom(sms.sent, employerPhone));

    await request(httpServerOf(app))
      .post('/api/v1/auth/otp/verify')
      .send({ phone: employerPhone, code: codeFrom(sms.sent, employerPhone) })
      .expect(200);

    const signedIn = await request(httpServerOf(app))
      .post('/api/v1/auth/login')
      .send({ phone: employerPhone, password })
      .expect(200);

    const signedInData = asRecord(asRecord(signedIn.body).data);
    const accessToken = stringField(signedInData, 'accessToken');
    const refreshToken = stringField(signedInData, 'refreshToken');

    const sessions = await request(httpServerOf(app))
      .get('/api/v1/auth/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    const sessionList = asRecord(sessions.body).data;
    if (!Array.isArray(sessionList)) {
      throw new Error('Liste de sessions inattendue');
    }
    expect(sessionList).toHaveLength(1);
    expect(asRecord(sessionList[0]).current).toBe(true);

    const rotated = await request(httpServerOf(app))
      .post('/api/v1/auth/refresh')
      .send({ refreshToken })
      .expect(200);

    await request(httpServerOf(app))
      .post('/api/v1/auth/refresh')
      .send({ refreshToken })
      .expect(401)
      .expect((response) => {
        expect(asRecord(asRecord(response.body).error).code).toBe('REFRESH_REUSED');
      });

    await request(httpServerOf(app))
      .get('/api/v1/auth/sessions')
      .set(
        'Authorization',
        `Bearer ${stringField(asRecord(asRecord(rotated.body).data), 'accessToken')}`,
      )
      .expect(401);
  });

  it('rejects a duplicate phone and a missing token', async () => {
    const employerPhone = phone();
    const body = {
      phone: employerPhone,
      password: 'Maison-Baol-2026',
      firstName: 'Awa',
      lastName: 'Diop',
    };
    await request(httpServerOf(app)).post('/api/v1/auth/register/employee').send(body).expect(201);
    await request(httpServerOf(app))
      .post('/api/v1/auth/register/employee')
      .send(body)
      .expect(409)
      .expect((response) => {
        expect(asRecord(asRecord(response.body).error).code).toBe('PHONE_ALREADY_REGISTERED');
      });

    await request(httpServerOf(app)).get('/api/v1/auth/sessions').expect(401);
    await request(httpServerOf(app))
      .post('/api/v1/auth/register/employer')
      .send({ phone: '771234567', password: 'court', firstName: '', lastName: 'Diop' })
      .expect(422);
  });

  it('signs in the seeded super admin and refuses that account on the mobile login', async () => {
    const admin = await request(httpServerOf(app))
      .post('/api/v1/auth/admin/login')
      .send({ email: 'admin@example.com', password: 'change-me-super-admin' })
      .expect(200);

    const adminUser = asRecord(asRecord(asRecord(admin.body).data).user);
    expect(adminUser.role).toBe(UserRole.SuperAdmin);

    await request(httpServerOf(app))
      .post('/api/v1/auth/login')
      .send({ phone: '+221700000000', password: 'change-me-super-admin' })
      .expect(401);
  });
});
