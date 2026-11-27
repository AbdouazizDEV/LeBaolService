import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './bootstrap/configure-app.js';
import { APP_CONFIG_NAMESPACE, type AppConfig } from './config/app.config.js';

const logger = new Logger('Bootstrap');
const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true });

configureApp(app);
app.enableShutdownHooks();

const appConfig = app.get(ConfigService).getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);
await app.listen(appConfig.port, appConfig.host);
logger.log(`${appConfig.name} écoute sur le port ${String(appConfig.port)}`);
