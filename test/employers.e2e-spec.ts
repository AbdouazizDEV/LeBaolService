import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { randomInt } from 'node:crypto';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap/configure-app.js';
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

async function registerActive(
  app: NestExpressApplication,
  sms: { sent: SmsMessage[] },
  rolePath: 'employer' | 'employee',
  number: string,
  password: string,
): Promise<string> {
  await request(httpServerOf(app))
    .post(`/api/v1/auth/register/${rolePath}`)
    .send({ phone: number, password, firstName: 'Test', lastName: 'User' })
    .expect(201);
  await request(httpServerOf(app))
    .post('/api/v1/auth/otp/verify')
    .send({ phone: number, code: codeFrom(sms.sent, number) })
    .expect(200);
  const login = await request(httpServerOf(app))
    .post('/api/v1/auth/login')
    .send({ phone: number, password })
    .expect(200);
  return stringField(asRecord(asRecord(login.body).data), 'accessToken');
}

describe('Employers (e2e)', () => {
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

  it('documents the 8 employer operations', async () => {
    const response = await request(httpServerOf(app)).get('/api/docs-json').expect(200);
    const paths = asRecord(asRecord(response.body).paths);
    const httpMethods = new Set(['get', 'post', 'put', 'patch', 'delete']);
    const ops = Object.entries(paths)
      .filter(([path]) => path.startsWith('/api/v1/employers'))
      .flatMap(([, operations]) =>
        Object.keys(asRecord(operations)).filter((method) => httpMethods.has(method)),
      );
    expect(ops).toHaveLength(8);
  });

  it('covers profile, dashboard, favorites and admin lookup', async () => {
    const password = 'Maison-Baol-2026';
    const employerPhone = phone();
    const employeePhone = phone();
    const employerToken = await registerActive(app, sms, 'employer', employerPhone, password);
    const employeeToken = await registerActive(app, sms, 'employee', employeePhone, password);
    const employerAuth = { Authorization: `Bearer ${employerToken}` };

    const employeeMe = await request(httpServerOf(app))
      .get('/api/v1/users/me')
      .set({ Authorization: `Bearer ${employeeToken}` })
      .expect(200);
    const employeeId = stringField(asRecord(asRecord(employeeMe.body).data), 'id');

    await request(httpServerOf(app))
      .post('/api/v1/employers/me/profile')
      .set(employerAuth)
      .send({
        city: 'Dakar',
        district: 'Almadies',
        preferredLanguages: ['fr'],
        householdSize: 4,
      })
      .expect(201);

    const profile = await request(httpServerOf(app))
      .get('/api/v1/employers/me/profile')
      .set(employerAuth)
      .expect(200);
    expect(asRecord(asRecord(profile.body).data).city).toBe('Dakar');

    await request(httpServerOf(app))
      .patch('/api/v1/employers/me/profile')
      .set(employerAuth)
      .send({ city: 'Thiès' })
      .expect(200);

    const dashboard = await request(httpServerOf(app))
      .get('/api/v1/employers/me/dashboard')
      .set(employerAuth)
      .expect(200);
    expect(asRecord(asRecord(dashboard.body).data).profileComplete).toBe(true);

    await request(httpServerOf(app))
      .post(`/api/v1/employers/me/favorites/${employeeId}`)
      .set(employerAuth)
      .expect(200);

    const favorites = await request(httpServerOf(app))
      .get('/api/v1/employers/me/favorites')
      .set(employerAuth)
      .expect(200);
    expect(asRecord(asRecord(favorites.body).data).items).toHaveLength(1);
    expect(JSON.stringify(favorites.body)).not.toContain(employeePhone);

    await request(httpServerOf(app))
      .delete(`/api/v1/employers/me/favorites/${employeeId}`)
      .set(employerAuth)
      .expect(200);

    const employerMe = await request(httpServerOf(app))
      .get('/api/v1/users/me')
      .set(employerAuth)
      .expect(200);
    const employerId = stringField(asRecord(asRecord(employerMe.body).data), 'id');

    const adminLogin = await request(httpServerOf(app))
      .post('/api/v1/auth/admin/login')
      .send({ email: 'admin@example.com', password: 'change-me-super-admin' })
      .expect(200);
    const adminToken = stringField(asRecord(asRecord(adminLogin.body).data), 'accessToken');

    const adminView = await request(httpServerOf(app))
      .get(`/api/v1/employers/${employerId}`)
      .set({ Authorization: `Bearer ${adminToken}` })
      .expect(200);
    expect(asRecord(asRecord(asRecord(adminView.body).data).profile as object).city).toBe('Thiès');
  });
});
