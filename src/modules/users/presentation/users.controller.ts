import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { ApiMessage } from '../../../shared/presentation/api-message.decorator.js';
import { ApiErrorEnvelopeDto } from '../../../shared/presentation/api-error.dto.js';
import { ConfirmPhoneChangeUseCase } from '../application/confirm-phone-change.use-case.js';
import { GetConsentsUseCase } from '../application/get-consents.use-case.js';
import { GetMyAccountUseCase } from '../application/get-my-account.use-case.js';
import { RequestAccountDeletionUseCase } from '../application/request-account-deletion.use-case.js';
import { RequestDataExportUseCase } from '../application/request-data-export.use-case.js';
import { RequestPhoneChangeUseCase } from '../application/request-phone-change.use-case.js';
import { UpdateConsentsUseCase } from '../application/update-consents.use-case.js';
import { UpdateMyAccountUseCase } from '../application/update-my-account.use-case.js';
import type { AuthenticatedUser } from '../../auth/presentation/authenticated-user.js';
import { CurrentUser } from '../../auth/presentation/current-user.decorator.js';
import {
  ConfirmPhoneChangeDto,
  RequestAccountDeletionDto,
  RequestPhoneChangeDto,
  UpdateConsentsDto,
  UpdateMyAccountDto,
} from './users-request.dto.js';
import {
  AccountDeletionRequestedEnvelopeDto,
  ConsentsEnvelopeDto,
  DataExportRequestedEnvelopeDto,
  PhoneChangeRequestedEnvelopeDto,
  PublicUserEnvelopeDto,
} from './users-response.dto.js';

const errors = ApiErrorEnvelopeDto;

@ApiTags('Users')
@ApiBearerAuth('access-token')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide', type: errors })
@ApiUnprocessableEntityResponse({ description: 'Corps invalide', type: errors })
@Controller('users')
export class UsersController {
  constructor(
    private readonly getMyAccount: GetMyAccountUseCase,
    private readonly updateMyAccount: UpdateMyAccountUseCase,
    private readonly requestPhoneChange: RequestPhoneChangeUseCase,
    private readonly confirmPhoneChange: ConfirmPhoneChangeUseCase,
    private readonly getConsents: GetConsentsUseCase,
    private readonly updateConsents: UpdateConsentsUseCase,
    private readonly requestDataExport: RequestDataExportUseCase,
    private readonly requestAccountDeletion: RequestAccountDeletionUseCase,
  ) {}

  @Get('me')
  @ApiMessage('users.me.loaded')
  @ApiOperation({ summary: 'Compte courant et rôle' })
  @ApiOkResponse({ type: PublicUserEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Compte introuvable', type: errors })
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.getMyAccount.execute(user.id);
  }

  @Patch('me')
  @ApiMessage('users.me.updated')
  @ApiOperation({ summary: 'Modifie nom, photo, langue' })
  @ApiOkResponse({ type: PublicUserEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Compte introuvable', type: errors })
  updateMe(@CurrentUser() user: AuthenticatedUser, @Body() body: UpdateMyAccountDto) {
    return this.updateMyAccount.execute({ userId: user.id, ...body });
  }

  @Post('me/phone/request-change')
  @HttpCode(HttpStatus.OK)
  @ApiMessage('users.phone.otp_sent')
  @ApiOperation({ summary: 'Demande un changement de numéro (OTP)' })
  @ApiOkResponse({ type: PhoneChangeRequestedEnvelopeDto })
  @ApiConflictResponse({ description: 'Numéro déjà utilisé', type: errors })
  requestPhone(@CurrentUser() user: AuthenticatedUser, @Body() body: RequestPhoneChangeDto) {
    return this.requestPhoneChange.execute({ userId: user.id, newPhone: body.newPhone });
  }

  @Post('me/phone/confirm-change')
  @HttpCode(HttpStatus.OK)
  @ApiMessage('users.phone.changed')
  @ApiOperation({ summary: 'Confirme le nouveau numéro avec l’OTP' })
  @ApiOkResponse({ type: PublicUserEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Demande introuvable', type: errors })
  confirmPhone(@CurrentUser() user: AuthenticatedUser, @Body() body: ConfirmPhoneChangeDto) {
    return this.confirmPhoneChange.execute({
      userId: user.id,
      newPhone: body.newPhone,
      code: body.code,
    });
  }

  @Get('me/consents')
  @ApiMessage('users.consents.loaded')
  @ApiOperation({ summary: 'Consentements données personnelles' })
  @ApiOkResponse({ type: ConsentsEnvelopeDto })
  listConsents(@CurrentUser() user: AuthenticatedUser) {
    return this.getConsents.execute(user.id);
  }

  @Put('me/consents')
  @ApiMessage('users.consents.updated')
  @ApiOperation({ summary: 'Met à jour les consentements' })
  @ApiOkResponse({ type: ConsentsEnvelopeDto })
  putConsents(@CurrentUser() user: AuthenticatedUser, @Body() body: UpdateConsentsDto) {
    return this.updateConsents.execute({ userId: user.id, consents: body.consents });
  }

  @Post('me/data-export')
  @HttpCode(HttpStatus.OK)
  @ApiMessage('users.export.requested')
  @ApiOperation({ summary: 'Demande l’export de ses données' })
  @ApiOkResponse({ type: DataExportRequestedEnvelopeDto })
  exportData(@CurrentUser() user: AuthenticatedUser) {
    return this.requestDataExport.execute(user.id);
  }

  @Delete('me')
  @HttpCode(HttpStatus.OK)
  @ApiMessage('users.deletion.requested')
  @ApiOperation({ summary: 'Demande la suppression du compte (droit à l’effacement)' })
  @ApiOkResponse({ type: AccountDeletionRequestedEnvelopeDto })
  @ApiConflictResponse({ description: 'Suppression déjà demandée', type: errors })
  deleteMe(@CurrentUser() user: AuthenticatedUser, @Body() body: RequestAccountDeletionDto) {
    return this.requestAccountDeletion.execute({ userId: user.id, reason: body.reason });
  }
}
