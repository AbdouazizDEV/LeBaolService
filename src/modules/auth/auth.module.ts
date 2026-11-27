import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '../../database/database.module.js';
import { SharedModule } from '../../shared/shared.module.js';
import { AdminLoginUseCase } from './application/admin-login.use-case.js';
import { AUTH_POLICY, createAuthPolicy } from './application/auth-policy.js';
import { ChangePasswordUseCase } from './application/change-password.use-case.js';
import { ForgotPasswordUseCase } from './application/forgot-password.use-case.js';
import { IssueSession } from './application/issue-session.js';
import { ListSessionsUseCase } from './application/list-sessions.use-case.js';
import { LoginUseCase } from './application/login.use-case.js';
import { LogoutAllUseCase } from './application/logout-all.use-case.js';
import { LogoutUseCase } from './application/logout.use-case.js';
import { OtpIssuer } from './application/otp-issuer.js';
import { RefreshSessionUseCase } from './application/refresh-session.use-case.js';
import { RegisterAccountUseCase } from './application/register-account.use-case.js';
import { ResendOtpUseCase } from './application/resend-otp.use-case.js';
import { ResetPasswordUseCase } from './application/reset-password.use-case.js';
import { RevokeSessionUseCase } from './application/revoke-session.use-case.js';
import { VerifyOtpUseCase } from './application/verify-otp.use-case.js';
import { SESSION_REPOSITORY } from './domain/auth-session.js';
import { OTP_CHALLENGE_REPOSITORY } from './domain/otp-challenge.js';
import { OTP_CODE_GENERATOR } from './domain/otp-code-generator.port.js';
import { TOKEN_ISSUER } from './domain/token-issuer.port.js';
import { USER_REPOSITORY } from './domain/user.js';
import { JwtTokenIssuer } from './infrastructure/jwt-token-issuer.adapter.js';
import { NumericOtpCodeGenerator } from './infrastructure/numeric-otp-code-generator.adapter.js';
import { OtpChallengeOrmEntity } from './infrastructure/otp-challenge.orm-entity.js';
import { SessionOrmEntity } from './infrastructure/session.orm-entity.js';
import { SuperAdminSeeder } from './infrastructure/super-admin.seeder.js';
import { TypeOrmOtpChallengeRepository } from './infrastructure/typeorm-otp-challenge.repository.js';
import { TypeOrmSessionRepository } from './infrastructure/typeorm-session.repository.js';
import { TypeOrmUserRepository } from './infrastructure/typeorm-user.repository.js';
import { UserOrmEntity } from './infrastructure/user.orm-entity.js';
import { AuthController } from './presentation/auth.controller.js';

const users = { provide: USER_REPOSITORY, useClass: TypeOrmUserRepository };
const sessions = { provide: SESSION_REPOSITORY, useClass: TypeOrmSessionRepository };
const otps = { provide: OTP_CHALLENGE_REPOSITORY, useClass: TypeOrmOtpChallengeRepository };
const tokens = { provide: TOKEN_ISSUER, useClass: JwtTokenIssuer };
const otpCodes = { provide: OTP_CODE_GENERATOR, useClass: NumericOtpCodeGenerator };
const policy = { provide: AUTH_POLICY, inject: [ConfigService], useFactory: createAuthPolicy };

@Module({
  imports: [
    SharedModule,
    DatabaseModule,
    TypeOrmModule.forFeature([UserOrmEntity, SessionOrmEntity, OtpChallengeOrmEntity]),
  ],
  controllers: [AuthController],
  providers: [
    users,
    sessions,
    otps,
    tokens,
    otpCodes,
    policy,
    OtpIssuer,
    IssueSession,
    RegisterAccountUseCase,
    VerifyOtpUseCase,
    ResendOtpUseCase,
    LoginUseCase,
    AdminLoginUseCase,
    RefreshSessionUseCase,
    LogoutUseCase,
    LogoutAllUseCase,
    ForgotPasswordUseCase,
    ResetPasswordUseCase,
    ChangePasswordUseCase,
    ListSessionsUseCase,
    RevokeSessionUseCase,
    SuperAdminSeeder,
  ],
  exports: [users, sessions, otps, tokens, otpCodes, policy, OtpIssuer, SuperAdminSeeder],
})
export class AuthModule {}
