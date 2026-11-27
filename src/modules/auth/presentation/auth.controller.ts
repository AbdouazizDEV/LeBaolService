import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { UserRole } from '../../../common/constants/user-role.js';
import { ApiMessage } from '../../../shared/presentation/api-message.decorator.js';
import { ApiErrorEnvelopeDto } from '../../../shared/presentation/api-error.dto.js';
import { Public } from '../../../shared/presentation/public.decorator.js';
import { AdminLoginUseCase } from '../application/admin-login.use-case.js';
import { ChangePasswordUseCase } from '../application/change-password.use-case.js';
import type { ClientContext } from '../application/client-context.js';
import { ForgotPasswordUseCase } from '../application/forgot-password.use-case.js';
import { ListSessionsUseCase } from '../application/list-sessions.use-case.js';
import { LoginUseCase } from '../application/login.use-case.js';
import { LogoutAllUseCase } from '../application/logout-all.use-case.js';
import { LogoutUseCase } from '../application/logout.use-case.js';
import { RefreshSessionUseCase } from '../application/refresh-session.use-case.js';
import { RegisterAccountUseCase } from '../application/register-account.use-case.js';
import { ResendOtpUseCase } from '../application/resend-otp.use-case.js';
import { ResetPasswordUseCase } from '../application/reset-password.use-case.js';
import { RevokeSessionUseCase } from '../application/revoke-session.use-case.js';
import { VerifyOtpUseCase } from '../application/verify-otp.use-case.js';
import { AuthRateLimit } from './auth-rate-limit.js';
import {
  AdminLoginDto,
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  LogoutDto,
  RefreshTokenDto,
  RegisterAccountDto,
  ResendOtpDto,
  ResetPasswordDto,
  VerifyOtpDto,
} from './auth-request.dto.js';
import {
  AcceptedEnvelopeDto,
  AuthTokensEnvelopeDto,
  ChangedPasswordEnvelopeDto,
  RegisteredAccountEnvelopeDto,
  ResetPasswordEnvelopeDto,
  RevokedEnvelopeDto,
  RevokedSessionEnvelopeDto,
  SessionListEnvelopeDto,
  VerifiedAccountEnvelopeDto,
} from './auth-response.dto.js';
import type { AuthenticatedUser } from './authenticated-user.js';
import { CurrentUser } from './current-user.decorator.js';

const errors = ApiErrorEnvelopeDto;

@ApiTags('Auth')
@AuthRateLimit()
@ApiTooManyRequestsResponse({ description: 'Trop de tentatives', type: errors })
@ApiUnprocessableEntityResponse({ description: 'Corps invalide', type: errors })
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerAccount: RegisterAccountUseCase,
    private readonly verifyOtp: VerifyOtpUseCase,
    private readonly resendOtp: ResendOtpUseCase,
    private readonly login: LoginUseCase,
    private readonly adminLogin: AdminLoginUseCase,
    private readonly refreshSession: RefreshSessionUseCase,
    private readonly logoutSession: LogoutUseCase,
    private readonly logoutAllSessions: LogoutAllUseCase,
    private readonly forgotPassword: ForgotPasswordUseCase,
    private readonly resetPassword: ResetPasswordUseCase,
    private readonly changePassword: ChangePasswordUseCase,
    private readonly listSessions: ListSessionsUseCase,
    private readonly revokeSession: RevokeSessionUseCase,
  ) {}

  @Post('register/employer')
  @Public()
  @ApiMessage('auth.register.otp_sent')
  @ApiOperation({ summary: 'Inscription employeur, envoie un OTP' })
  @ApiCreatedResponse({ type: RegisteredAccountEnvelopeDto })
  @ApiConflictResponse({ description: 'Numéro déjà utilisé', type: errors })
  registerEmployer(@Body() body: RegisterAccountDto) {
    return this.registerAccount.execute({ ...body, role: UserRole.Employer });
  }

  @Post('register/employee')
  @Public()
  @ApiMessage('auth.register.otp_sent')
  @ApiOperation({ summary: 'Inscription employé, envoie un OTP' })
  @ApiCreatedResponse({ type: RegisteredAccountEnvelopeDto })
  @ApiConflictResponse({ description: 'Numéro déjà utilisé', type: errors })
  registerEmployee(@Body() body: RegisterAccountDto) {
    return this.registerAccount.execute({ ...body, role: UserRole.Employee });
  }

  @Post('otp/verify')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiMessage('auth.otp.verified')
  @ApiOperation({ summary: "Vérifie l'OTP et active le compte" })
  @ApiOkResponse({ type: VerifiedAccountEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Code invalide, expiré ou épuisé', type: errors })
  @ApiConflictResponse({ description: 'Compte déjà actif', type: errors })
  @ApiForbiddenResponse({ description: 'Compte suspendu', type: errors })
  verify(@Body() body: VerifyOtpDto) {
    return this.verifyOtp.execute(body);
  }

  @Post('otp/resend')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiMessage('auth.otp.resent')
  @ApiOperation({ summary: 'Renvoie un OTP' })
  @ApiOkResponse({ type: AcceptedEnvelopeDto })
  @ApiConflictResponse({ description: 'Compte déjà actif', type: errors })
  @ApiForbiddenResponse({ description: 'Compte suspendu', type: errors })
  resend(@Body() body: ResendOtpDto) {
    return this.resendOtp.execute(body);
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiMessage('auth.login.success')
  @ApiOperation({ summary: 'Connexion téléphone + mot de passe' })
  @ApiOkResponse({ type: AuthTokensEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides', type: errors })
  @ApiForbiddenResponse({ description: 'Compte en attente ou suspendu', type: errors })
  loginWithPhone(@Body() body: LoginDto, @Req() request: Request) {
    return this.login.execute({ ...body, client: clientContext(request) });
  }

  @Post('admin/login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiMessage('auth.login.success')
  @ApiOperation({ summary: 'Connexion back-office (email + mot de passe)' })
  @ApiOkResponse({ type: AuthTokensEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides', type: errors })
  @ApiForbiddenResponse({ description: 'Compte suspendu', type: errors })
  loginAdmin(@Body() body: AdminLoginDto, @Req() request: Request) {
    return this.adminLogin.execute({ ...body, client: clientContext(request) });
  }

  @Post('refresh')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiMessage('auth.refresh.success')
  @ApiOperation({ summary: 'Échange le refresh token (rotation)' })
  @ApiOkResponse({ type: AuthTokensEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Jeton invalide ou réutilisé', type: errors })
  refresh(@Body() body: RefreshTokenDto, @Req() request: Request) {
    return this.refreshSession.execute({
      refreshToken: body.refreshToken,
      client: clientContext(request),
    });
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiMessage('auth.logout.done')
  @ApiOperation({ summary: 'Révoque le refresh token courant' })
  @ApiOkResponse({ type: RevokedEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide', type: errors })
  logout(@CurrentUser() user: AuthenticatedUser, @Body() body: LogoutDto) {
    return this.logoutSession.execute({
      userId: user.id,
      sessionId: user.sessionId,
      refreshToken: body.refreshToken,
    });
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiMessage('auth.logout_all.done')
  @ApiOperation({ summary: 'Révoque toutes les sessions' })
  @ApiOkResponse({ type: RevokedEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide', type: errors })
  logoutAll(@CurrentUser() user: AuthenticatedUser) {
    return this.logoutAllSessions.execute({ userId: user.id });
  }

  @Post('password/forgot')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiMessage('auth.password.forgot')
  @ApiOperation({ summary: 'Envoie un OTP de réinitialisation' })
  @ApiOkResponse({ type: AcceptedEnvelopeDto })
  forgot(@Body() body: ForgotPasswordDto) {
    return this.forgotPassword.execute(body);
  }

  @Post('password/reset')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiMessage('auth.password.reset')
  @ApiOperation({ summary: "Réinitialise le mot de passe avec l'OTP" })
  @ApiOkResponse({ type: ResetPasswordEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Code invalide, expiré ou épuisé', type: errors })
  reset(@Body() body: ResetPasswordDto) {
    return this.resetPassword.execute(body);
  }

  @Patch('password/change')
  @ApiBearerAuth('access-token')
  @ApiMessage('auth.password.changed')
  @ApiOperation({ summary: 'Change le mot de passe (ancien + nouveau)' })
  @ApiOkResponse({ type: ChangedPasswordEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Jeton ou mot de passe actuel invalide', type: errors })
  change(@CurrentUser() user: AuthenticatedUser, @Body() body: ChangePasswordDto) {
    return this.changePassword.execute({
      userId: user.id,
      sessionId: user.sessionId,
      currentPassword: body.currentPassword,
      newPassword: body.newPassword,
    });
  }

  @Get('sessions')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Liste des sessions actives' })
  @ApiOkResponse({ type: SessionListEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide', type: errors })
  sessions(@CurrentUser() user: AuthenticatedUser) {
    return this.listSessions.execute({ userId: user.id, sessionId: user.sessionId });
  }

  @Delete('sessions/:sessionId')
  @ApiBearerAuth('access-token')
  @ApiMessage('auth.session.revoked')
  @ApiOperation({ summary: 'Révoque une session précise' })
  @ApiParam({ name: 'sessionId', format: 'uuid', example: '8b6d1c20-6a4e-4f0a-9d3b-1c2e3f4a5b6c' })
  @ApiOkResponse({ type: RevokedSessionEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide', type: errors })
  @ApiNotFoundResponse({ description: 'Session introuvable', type: errors })
  revoke(
    @CurrentUser() user: AuthenticatedUser,
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
  ) {
    return this.revokeSession.execute({ userId: user.id, sessionId });
  }
}

function clientContext(request: Request): ClientContext {
  return {
    userAgent: request.header('user-agent') ?? null,
    ipAddress: request.ip ?? null,
  };
}
