import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { configurationLoaders } from './config/configuration.js';
import { resolveEnvFilePath } from './config/env-files.js';
import { validateEnvironment } from './config/env.schema.js';
import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { JwtAuthGuard } from './modules/auth/presentation/jwt-auth.guard.js';
import { CatalogsModule } from './modules/catalogs/catalogs.module.js';
import { EmployeesModule } from './modules/employees/employees.module.js';
import { EmployersModule } from './modules/employers/employers.module.js';
import { MediaModule } from './modules/media/media.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { VerificationsModule } from './modules/verifications/verifications.module.js';
import { ApiExceptionFilter } from './shared/presentation/api-exception.filter.js';
import { ApiResponseInterceptor } from './shared/presentation/api-response.interceptor.js';
import { RateLimitGuard } from './shared/presentation/rate-limit.guard.js';
import { SharedModule } from './shared/shared.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      expandVariables: false,
      envFilePath: resolveEnvFilePath(process.env.NODE_ENV),
      validate: validateEnvironment,
      load: configurationLoaders,
    }),
    DatabaseModule,
    SharedModule,
    AuthModule,
    UsersModule,
    EmployersModule,
    EmployeesModule,
    CatalogsModule,
    VerificationsModule,
    MediaModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: RateLimitGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: ApiResponseInterceptor },
  ],
})
export class AppModule {}
