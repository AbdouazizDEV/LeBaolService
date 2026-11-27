import { ConfigService } from '@nestjs/config';
import { Test, type TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppModule } from './app.module.js';
import { APP_CONFIG_NAMESPACE, type AppConfig } from './config/app.config.js';

describe('AppController', () => {
  let moduleRef: TestingModule;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('returns metadata from the validated configuration', () => {
    const controller = moduleRef.get(AppController);
    const appConfig = moduleRef.get(ConfigService).getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);

    expect(controller.getMetadata()).toEqual({
      name: appConfig.name,
      environment: appConfig.nodeEnv,
      apiVersion: appConfig.apiVersion,
    });
  });
});
