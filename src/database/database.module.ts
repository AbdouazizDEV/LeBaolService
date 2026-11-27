import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule, type TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DATABASE_CONFIG_NAMESPACE, type DatabaseConfig } from '../config/database.config.js';
import { CreateAuthTables1735689600000 } from './migrations/1735689600000-create-auth-tables.js';
import { CreateUsersProfileTables1735689700000 } from './migrations/1735689700000-create-users-profile-tables.js';
import { CreateEmployerTables1735689800000 } from './migrations/1735689800000-create-employer-tables.js';
import { CreateMediaAssetsTable1735689900000 } from './migrations/1735689900000-create-media-assets-table.js';
import { CreateEmployeeTables1735690000000 } from './migrations/1735690000000-create-employee-tables.js';
import { CreateCatalogTables1735690100000 } from './migrations/1735690100000-create-catalog-tables.js';
import { CreateVerificationTables1735690200000 } from './migrations/1735690200000-create-verification-tables.js';
import { TypeOrmUnitOfWork } from './typeorm-unit-of-work.js';
import { UNIT_OF_WORK } from '../shared/domain/unit-of-work.port.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        const database = config.getOrThrow<DatabaseConfig>(DATABASE_CONFIG_NAMESPACE);
        return {
          type: 'postgres',
          host: database.host,
          port: database.port,
          username: database.user,
          password: database.password,
          database: database.name,
          ssl: database.ssl ? { rejectUnauthorized: true } : false,
          synchronize: false,
          autoLoadEntities: true,
          retryAttempts: 2,
          migrations: [
            CreateAuthTables1735689600000,
            CreateUsersProfileTables1735689700000,
            CreateEmployerTables1735689800000,
            CreateMediaAssetsTable1735689900000,
            CreateEmployeeTables1735690000000,
            CreateCatalogTables1735690100000,
            CreateVerificationTables1735690200000,
          ],
        };
      },
    }),
  ],
  providers: [TypeOrmUnitOfWork, { provide: UNIT_OF_WORK, useExisting: TypeOrmUnitOfWork }],
  exports: [TypeOrmUnitOfWork, UNIT_OF_WORK],
})
export class DatabaseModule {}
