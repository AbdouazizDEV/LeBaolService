import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { randomInt } from 'node:crypto';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap/configure-app.js';
import { ConsentType } from '../src/common/constants/consent-type.js';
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

describe('Users (e2e)', () => {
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

  it('documents the 8 users routes', async () => {
    const response = await request(httpServerOf(app)).get('/api/docs-json').expect(200);
    const document = asRecord(response.body);
    const paths = asRecord(document.paths);
    const httpMethods = new Set(['get', 'post', 'put', 'patch', 'delete']);
    const userOperations = Object.entries(paths)
      .filter(([path]) => path.startsWith('/api/v1/users'))
      .flatMap(([, operations]) =>
        Object.keys(asRecord(operations)).filter((method) => httpMethods.has(method)),
      );
    expect(userOperations).toHaveLength(8);
  });

  it('manages the current account, consents, phone, export and deletion', async () => {
    const employerPhone = phone();
    const nextPhone = phone();
    const password = 'Maison-Baol-2026';

    await request(httpServerOf(app))
      .post('/api/v1/auth/register/employer')
      .send({ phone: employerPhone, password, firstName: 'Awa', lastName: 'Diop' })
      .expect(201);

    await request(httpServerOf(app))
      .post('/api/v1/auth/otp/verify')
      .send({ phone: employerPhone, code: codeFrom(sms.sent, employerPhone) })
      .expect(200);

    const login = await request(httpServerOf(app))
      .post('/api/v1/auth/login')
      .send({ phone: employerPhone, password })
      .expect(200);
    const accessToken = stringField(asRecord(asRecord(login.body).data), 'accessToken');
    const auth = { Authorization: `Bearer ${accessToken}` };

    const me = await request(httpServerOf(app)).get('/api/v1/users/me').set(auth).expect(200);
    expect(asRecord(asRecord(me.body).data).phone).toBe(employerPhone);

    const patched = await request(httpServerOf(app))
      .patch('/api/v1/users/me')
      .set(auth)
      .send({ firstName: 'Astou', locale: 'en' })
      .expect(200);
    expect(asRecord(asRecord(patched.body).data).firstName).toBe('Astou');
    expect(asRecord(asRecord(patched.body).data).locale).toBe('en');

    const consents = await request(httpServerOf(app))
      .put('/api/v1/users/me/consents')
      .set(auth)
      .send({ consents: [{ type: ConsentType.MarketingSms, granted: true }] })
      .expect(200);
    const items = asRecord(asRecord(consents.body).data).items;
    expect(Array.isArray(items)).toBe(true);

    await request(httpServerOf(app))
      .post('/api/v1/users/me/phone/request-change')
      .set(auth)
      .send({ newPhone: nextPhone })
      .expect(200);

    const confirmed = await request(httpServerOf(app))
      .post('/api/v1/users/me/phone/confirm-change')
      .set(auth)
      .send({ newPhone: nextPhone, code: codeFrom(sms.sent, nextPhone) })
      .expect(200);
    expect(asRecord(asRecord(confirmed.body).data).phone).toBe(nextPhone);

    const relogin = await request(httpServerOf(app))
      .post('/api/v1/auth/login')
      .send({ phone: nextPhone, password })
      .expect(200);
    const nextAccess = stringField(asRecord(asRecord(relogin.body).data), 'accessToken');
    const nextAuth = { Authorization: `Bearer ${nextAccess}` };

    await request(httpServerOf(app)).post('/api/v1/users/me/data-export').set(nextAuth).expect(200);
    await request(httpServerOf(app))
      .delete('/api/v1/users/me')
      .set(nextAuth)
      .send({ reason: 'Test e2e' })
      .expect(200);
  });
});
