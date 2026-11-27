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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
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
import { MediaKind } from '../../../common/constants/media-kind.js';
import { ApiMessage } from '../../../shared/presentation/api-message.decorator.js';
import { ApiErrorEnvelopeDto } from '../../../shared/presentation/api-error.dto.js';
import type { AuthenticatedUser } from '../../auth/presentation/authenticated-user.js';
import { CurrentUser } from '../../auth/presentation/current-user.decorator.js';
import { CreateUploadSignatureUseCase } from '../application/create-upload-signature.use-case.js';
import { DeleteMediaUseCase } from '../application/delete-media.use-case.js';
import { GetMediaUseCase } from '../application/get-media.use-case.js';
import { ListMyMediaUseCase } from '../application/list-my-media.use-case.js';
import { UploadMediaUseCase } from '../application/upload-media.use-case.js';
import { UploadSignatureDto } from './media-request.dto.js';
import {
  MediaAssetEnvelopeDto,
  MediaDeletedEnvelopeDto,
  MediaListEnvelopeDto,
  UploadSignatureEnvelopeDto,
} from './media-response.dto.js';

const errors = ApiErrorEnvelopeDto;

type MulterFile = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
};

@ApiTags('Media')
@ApiBearerAuth('access-token')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide', type: errors })
@ApiUnprocessableEntityResponse({ description: 'Fichier ou corps invalide', type: errors })
@Controller('media')
export class MediaController {
  constructor(
    private readonly uploadMedia: UploadMediaUseCase,
    private readonly listMyMedia: ListMyMediaUseCase,
    private readonly getMedia: GetMediaUseCase,
    private readonly deleteMedia: DeleteMediaUseCase,
    private readonly createUploadSignature: CreateUploadSignatureUseCase,
  ) {}

  @Post('upload/image')
  @ApiMessage('media.uploaded')
  @ApiOperation({ summary: 'Upload d’une image (multipart)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiCreatedResponse({ type: MediaAssetEnvelopeDto })
  @UseInterceptors(FileInterceptor('file'))
  uploadImage(@CurrentUser() user: AuthenticatedUser, @UploadedFile() file?: MulterFile) {
    return this.uploadMedia.execute({
      ownerUserId: user.id,
      kind: MediaKind.Image,
      file: file
        ? {
            buffer: file.buffer,
            mimeType: file.mimetype,
            originalName: file.originalname,
            size: file.size,
          }
        : undefined,
    });
  }

  @Post('upload/video')
  @ApiMessage('media.uploaded')
  @ApiOperation({ summary: 'Upload d’une vidéo (multipart)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiCreatedResponse({ type: MediaAssetEnvelopeDto })
  @UseInterceptors(FileInterceptor('file'))
  uploadVideo(@CurrentUser() user: AuthenticatedUser, @UploadedFile() file?: MulterFile) {
    return this.uploadMedia.execute({
      ownerUserId: user.id,
      kind: MediaKind.Video,
      file: file
        ? {
            buffer: file.buffer,
            mimeType: file.mimetype,
            originalName: file.originalname,
            size: file.size,
          }
        : undefined,
    });
  }

  @Post('upload-signature')
  @HttpCode(HttpStatus.OK)
  @ApiMessage('media.signature_created')
  @ApiOperation({ summary: 'Signature pour un upload direct depuis le client' })
  @ApiOkResponse({ type: UploadSignatureEnvelopeDto })
  signature(@Body() body: UploadSignatureDto) {
    return this.createUploadSignature.execute({ resourceType: body.resourceType });
  }

  @Get('me')
  @ApiMessage('media.listed')
  @ApiOperation({ summary: 'Liste ses médias' })
  @ApiOkResponse({ type: MediaListEnvelopeDto })
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.listMyMedia.execute(user.id);
  }

  @Get(':mediaId')
  @ApiMessage('media.loaded')
  @ApiOperation({ summary: 'Métadonnées et URL d’un média (accès contrôlé)' })
  @ApiParam({ name: 'mediaId', format: 'uuid' })
  @ApiOkResponse({ type: MediaAssetEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Média introuvable', type: errors })
  @ApiForbiddenResponse({ description: 'Accès refusé', type: errors })
  byId(@CurrentUser() user: AuthenticatedUser, @Param('mediaId', ParseUUIDPipe) mediaId: string) {
    return this.getMedia.execute({ mediaId, requesterId: user.id });
  }

  @Delete(':mediaId')
  @HttpCode(HttpStatus.OK)
  @ApiMessage('media.deleted')
  @ApiOperation({ summary: 'Supprime le média (stockage + base)' })
  @ApiParam({ name: 'mediaId', format: 'uuid' })
  @ApiOkResponse({ type: MediaDeletedEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Média introuvable', type: errors })
  @ApiForbiddenResponse({ description: 'Accès refusé', type: errors })
  remove(@CurrentUser() user: AuthenticatedUser, @Param('mediaId', ParseUUIDPipe) mediaId: string) {
    return this.deleteMedia.execute({ mediaId, requesterId: user.id });
  }
}
