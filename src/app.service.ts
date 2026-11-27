import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppMetadataDto } from './app.metadata.dto.js';
import { APP_CONFIG_NAMESPACE, type AppConfig } from './config/app.config.js';

@Injectable()
export class AppService {
  constructor(private readonly config: ConfigService) {}

  getMetadata(): AppMetadataDto {
    const appConfig = this.config.getOrThrow<AppConfig>(APP_CONFIG_NAMESPACE);

    return {
      name: appConfig.name,
      environment: appConfig.nodeEnv,
      apiVersion: appConfig.apiVersion,
    };
  }
}
