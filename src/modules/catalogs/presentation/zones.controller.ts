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
  Query,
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
import { Public } from '../../../shared/presentation/public.decorator.js';
import { Roles } from '../../../shared/presentation/roles.decorator.js';
import { RolesGuard } from '../../../shared/presentation/roles.guard.js';
import {
  CreateZoneUseCase,
  DeleteZoneUseCase,
  GetZoneUseCase,
  ListZonesUseCase,
  UpdateZoneUseCase,
} from '../application/zones.use-cases.js';
import { CreateZoneDto, UpdateZoneDto, ZonesQueryDto } from './catalogs-request.dto.js';
import {
  CatalogDeletedEnvelopeDto,
  ZoneEnvelopeDto,
  ZoneListEnvelopeDto,
} from './catalogs-response.dto.js';

const errors = ApiErrorEnvelopeDto;
const adminRoles = [UserRole.Admin, UserRole.SuperAdmin] as const;

@ApiTags('Zones')
@Controller('zones')
@UseGuards(RolesGuard)
@ApiUnprocessableEntityResponse({ description: 'Corps invalide', type: errors })
export class ZonesController {
  constructor(
    private readonly listZones: ListZonesUseCase,
    private readonly getZone: GetZoneUseCase,
    private readonly createZone: CreateZoneUseCase,
    private readonly updateZone: UpdateZoneUseCase,
    private readonly deleteZone: DeleteZoneUseCase,
  ) {}

  @Get()
  @Public()
  @ApiMessage('catalogs.zones.listed')
  @ApiOperation({ summary: 'Liste des zones, filtre parentId (arbre)' })
  @ApiOkResponse({ type: ZoneListEnvelopeDto })
  list(@Query() query: ZonesQueryDto) {
    return this.listZones.execute(query.parentId);
  }

  @Get(':id')
  @Public()
  @ApiMessage('catalogs.zones.loaded')
  @ApiOperation({ summary: "Détail d'une zone" })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: ZoneEnvelopeDto })
  @ApiNotFoundResponse({ type: errors })
  byId(@Param('id', ParseUUIDPipe) id: string) {
    return this.getZone.execute(id);
  }

  @Post()
  @ApiBearerAuth('access-token')
  @Roles(...adminRoles)
  @ApiMessage('catalogs.zones.created')
  @ApiOperation({ summary: 'Crée une zone' })
  @ApiCreatedResponse({ type: ZoneEnvelopeDto })
  @ApiUnauthorizedResponse({ type: errors })
  @ApiForbiddenResponse({ type: errors })
  @ApiConflictResponse({ type: errors })
  create(@Body() body: CreateZoneDto) {
    return this.createZone.execute(body);
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @Roles(...adminRoles)
  @ApiMessage('catalogs.zones.updated')
  @ApiOperation({ summary: 'Modifie une zone' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: ZoneEnvelopeDto })
  @ApiUnauthorizedResponse({ type: errors })
  @ApiForbiddenResponse({ type: errors })
  @ApiNotFoundResponse({ type: errors })
  @ApiConflictResponse({ type: errors })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateZoneDto) {
    return this.updateZone.execute({ id, ...body });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @Roles(...adminRoles)
  @ApiMessage('catalogs.zones.deleted')
  @ApiOperation({ summary: 'Supprime (soft delete)' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: CatalogDeletedEnvelopeDto })
  @ApiUnauthorizedResponse({ type: errors })
  @ApiForbiddenResponse({ type: errors })
  @ApiNotFoundResponse({ type: errors })
  @ApiConflictResponse({ description: 'Zone encore parente', type: errors })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.deleteZone.execute(id);
  }
}
