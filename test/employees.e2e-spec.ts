import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { randomInt } from 'node:crypto';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap/configure-app.js';
import { VerificationStatus } from '../src/common/constants/verification-status.js';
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

describe('Employees (e2e)', () => {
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

  it('documents the 10 employee operations', async () => {
    const response = await request(httpServerOf(app)).get('/api/docs-json').expect(200);
    const paths = asRecord(asRecord(response.body).paths);
    const httpMethods = new Set(['get', 'post', 'put', 'patch', 'delete']);
    const ops = Object.entries(paths)
      .filter(([path]) => path.startsWith('/api/v1/employees'))
      .flatMap(([, operations]) =>
        Object.keys(asRecord(operations)).filter((method) => httpMethods.has(method)),
      );
    expect(ops).toHaveLength(10);
  });

  it('covers private profile flows and public fiche without contact', async () => {
    const password = 'Maison-Baol-2026';
    const employeePhone = phone();
    const employerPhone = phone();
    const employeeToken = await registerActive(app, sms, 'employee', employeePhone, password);
    const employerToken = await registerActive(app, sms, 'employer', employerPhone, password);
    const employeeAuth = { Authorization: `Bearer ${employeeToken}` };
    const employerAuth = { Authorization: `Bearer ${employerToken}` };

    const me = await request(httpServerOf(app))
      .get('/api/v1/users/me')
      .set(employeeAuth)
      .expect(200);
    const employeeId = stringField(asRecord(asRecord(me.body).data), 'id');

    await request(httpServerOf(app))
      .post('/api/v1/employees/me/profile')
      .set(employeeAuth)
      .send({
        jobCategory: 'menage',
        yearsOfExperience: 3,
        expectedSalaryAmount: 150000,
        preferredLanguages: ['fr'],
      })
      .expect(201);

    await request(httpServerOf(app))
      .patch('/api/v1/employees/me/availability')
      .set(employeeAuth)
      .send({
        status: 'AVAILABLE',
        schedule: [{ dayOfWeek: 1, startTime: '08:00', endTime: '16:00' }],
      })
      .expect(200);

    await request(httpServerOf(app))
      .put('/api/v1/employees/me/skills')
      .set(employeeAuth)
      .send({ skills: ['menage', 'repassage'] })
      .expect(200);

    await request(httpServerOf(app))
      .put('/api/v1/employees/me/zones')
      .set(employeeAuth)
      .send({ zones: ['dakar-plateau'] })
      .expect(200);

    const dashboard = await request(httpServerOf(app))
      .get('/api/v1/employees/me/dashboard')
      .set(employeeAuth)
      .expect(200);
    expect(asRecord(asRecord(dashboard.body).data).profileComplete).toBe(true);

    await request(httpServerOf(app))
      .get('/api/v1/employees/me/earnings')
      .set(employeeAuth)
      .expect(200);

    await request(httpServerOf(app))
      .get(`/api/v1/employees/${employeeId}`)
      .set(employerAuth)
      .expect(404);

    await app.get(DataSource).query(
      `UPDATE employee_profiles
       SET verification_status = $1, verified_badge = true
       WHERE user_id = $2`,
      [VerificationStatus.Approved, employeeId],
    );

    const publicCard = await request(httpServerOf(app))
      .get(`/api/v1/employees/${employeeId}`)
      .set(employerAuth)
      .expect(200);
    const data = asRecord(asRecord(publicCard.body).data);
    expect(data.employeeId).toBe(employeeId);
    expect(JSON.stringify(publicCard.body)).not.toContain(employeePhone);
    expect(data).not.toHaveProperty('phone');
    expect(data).not.toHaveProperty('email');

    const reviews = await request(httpServerOf(app))
      .get(`/api/v1/employees/${employeeId}/reviews`)
      .set(employerAuth)
      .expect(200);
    expect(asRecord(asRecord(reviews.body).data).items).toEqual([]);
  });
});
