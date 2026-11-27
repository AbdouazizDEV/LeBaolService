import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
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
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { UserRole } from '../../../common/constants/user-role.js';
import { ApiMessage } from '../../../shared/presentation/api-message.decorator.js';
import { ApiErrorEnvelopeDto } from '../../../shared/presentation/api-error.dto.js';
import { Roles } from '../../../shared/presentation/roles.decorator.js';
import { RolesGuard } from '../../../shared/presentation/roles.guard.js';
import type { AuthenticatedUser } from '../../auth/presentation/authenticated-user.js';
import { CurrentUser } from '../../auth/presentation/current-user.decorator.js';
import { AddReferenceUseCase } from '../application/add-reference.use-case.js';
import { DeleteDocumentUseCase } from '../application/delete-document.use-case.js';
import { DeleteReferenceUseCase } from '../application/delete-reference.use-case.js';
import { DepositDocumentUseCase } from '../application/deposit-document.use-case.js';
import { GetMyVerificationStatusUseCase } from '../application/get-my-verification-status.use-case.js';
import { ListMyDocumentsUseCase } from '../application/list-my-documents.use-case.js';
import { ListMyReferencesUseCase } from '../application/list-my-references.use-case.js';
import { SubmitVerificationUseCase } from '../application/submit-verification.use-case.js';
import { AddReferenceDto, DepositDocumentDto } from './verifications-request.dto.js';
import {
  SubmitVerificationEnvelopeDto,
  VerificationDeletedEnvelopeDto,
  VerificationDocumentEnvelopeDto,
  VerificationDocumentListEnvelopeDto,
  VerificationReferenceEnvelopeDto,
  VerificationReferenceListEnvelopeDto,
  VerificationStatusEnvelopeDto,
} from './verifications-response.dto.js';

const errors = ApiErrorEnvelopeDto;

@ApiTags('Verifications')
@ApiBearerAuth('access-token')
@UseGuards(RolesGuard)
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide', type: errors })
@ApiForbiddenResponse({ description: 'Rôle insuffisant', type: errors })
@ApiUnprocessableEntityResponse({ description: 'Corps invalide', type: errors })
@Controller('verifications')
export class VerificationsController {
  constructor(
    private readonly depositDocument: DepositDocumentUseCase,
    private readonly listDocuments: ListMyDocumentsUseCase,
    private readonly deleteDocument: DeleteDocumentUseCase,
    private readonly addReference: AddReferenceUseCase,
    private readonly listReferences: ListMyReferencesUseCase,
    private readonly deleteReference: DeleteReferenceUseCase,
    private readonly submitVerification: SubmitVerificationUseCase,
    private readonly getStatus: GetMyVerificationStatusUseCase,
  ) {}

  @Post('documents')
  @Roles(UserRole.Employer, UserRole.Employee)
  @ApiMessage('verifications.documents.created')
  @ApiOperation({ summary: 'Dépose une pièce (identité, justificatif) liée à un média' })
  @ApiCreatedResponse({ type: VerificationDocumentEnvelopeDto })
  @ApiConflictResponse({ description: 'Dossier verrouillé', type: errors })
  createDocument(@CurrentUser() user: AuthenticatedUser, @Body() body: DepositDocumentDto) {
    return this.depositDocument.execute({
      userId: user.id,
      documentType: body.documentType,
      mediaId: body.mediaId,
      side: body.side,
    });
  }

  @Get('documents/me')
  @Roles(UserRole.Employer, UserRole.Employee)
  @ApiMessage('verifications.documents.listed')
  @ApiOperation({ summary: 'Liste ses pièces et leur statut' })
  @ApiOkResponse({ type: VerificationDocumentListEnvelopeDto })
  myDocuments(@CurrentUser() user: AuthenticatedUser) {
    return this.listDocuments.execute(user.id);
  }

  @Delete('documents/:documentId')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.Employer, UserRole.Employee)
  @ApiMessage('verifications.documents.deleted')
  @ApiOperation({ summary: 'Retire une pièce non validée' })
  @ApiParam({ name: 'documentId', format: 'uuid' })
  @ApiOkResponse({ type: VerificationDeletedEnvelopeDto })
  @ApiNotFoundResponse({ type: errors })
  @ApiConflictResponse({ description: 'Pièce déjà validée', type: errors })
  removeDocument(
    @CurrentUser() user: AuthenticatedUser,
    @Param('documentId', ParseUUIDPipe) documentId: string,
  ) {
    return this.deleteDocument.execute({ userId: user.id, documentId });
  }

  @Post('references')
  @Roles(UserRole.Employee)
  @ApiMessage('verifications.references.created')
  @ApiOperation({ summary: 'Ajoute une référence (ancien employeur)' })
  @ApiCreatedResponse({ type: VerificationReferenceEnvelopeDto })
  @ApiConflictResponse({ description: 'Dossier verrouillé', type: errors })
  createReference(@CurrentUser() user: AuthenticatedUser, @Body() body: AddReferenceDto) {
    return this.addReference.execute({ userId: user.id, ...body });
  }

  @Get('references/me')
  @Roles(UserRole.Employee)
  @ApiMessage('verifications.references.listed')
  @ApiOperation({ summary: 'Liste ses références et leur statut' })
  @ApiOkResponse({ type: VerificationReferenceListEnvelopeDto })
  myReferences(@CurrentUser() user: AuthenticatedUser) {
    return this.listReferences.execute(user.id);
  }

  @Delete('references/:referenceId')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.Employee)
  @ApiMessage('verifications.references.deleted')
  @ApiOperation({ summary: 'Retire une référence non vérifiée' })
  @ApiParam({ name: 'referenceId', format: 'uuid' })
  @ApiOkResponse({ type: VerificationDeletedEnvelopeDto })
  @ApiNotFoundResponse({ type: errors })
  @ApiConflictResponse({ description: 'Référence déjà vérifiée', type: errors })
  removeReference(
    @CurrentUser() user: AuthenticatedUser,
    @Param('referenceId', ParseUUIDPipe) referenceId: string,
  ) {
    return this.deleteReference.execute({ userId: user.id, referenceId });
  }

  @Post('submit')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.Employee)
  @ApiMessage('verifications.submit.accepted')
  @ApiOperation({ summary: 'Soumet le dossier à validation' })
  @ApiOkResponse({ type: SubmitVerificationEnvelopeDto })
  @ApiConflictResponse({ type: errors })
  submit(@CurrentUser() user: AuthenticatedUser) {
    return this.submitVerification.execute({ userId: user.id, role: user.role });
  }

  @Get('status/me')
  @Roles(UserRole.Employer, UserRole.Employee)
  @ApiMessage('verifications.status.loaded')
  @ApiOperation({
    summary: 'Statut : en attente, validé, rejeté, corrections demandées',
  })
  @ApiOkResponse({ type: VerificationStatusEnvelopeDto })
  status(@CurrentUser() user: AuthenticatedUser) {
    return this.getStatus.execute({ userId: user.id, role: user.role });
  }
}
