import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from '../app.module.js';

const logger = new Logger('Migrate');
const app = await NestFactory.createApplicationContext(AppModule, {
  logger: ['error', 'warn', 'log'],
});

try {
  const applied = await app.get(DataSource).runMigrations();
  logger.log(`${String(applied.length)} migration(s) appliquée(s)`);
} finally {
  await app.close();
}
