import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { SuperAdminSeeder } from '../modules/auth/infrastructure/super-admin.seeder.js';

const logger = new Logger('Seed');
const app = await NestFactory.createApplicationContext(AppModule, {
  logger: ['error', 'warn', 'log'],
});

try {
  const result = await app.get(SuperAdminSeeder).seed();
  logger.log(result === 'created' ? 'SUPER_ADMIN créé' : 'SUPER_ADMIN déjà présent');
} finally {
  await app.close();
}
