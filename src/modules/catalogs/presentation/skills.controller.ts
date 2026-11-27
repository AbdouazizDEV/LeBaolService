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
  CreateSkillUseCase,
  DeleteSkillUseCase,
  ListSkillsUseCase,
  UpdateSkillUseCase,
} from '../application/skills.use-cases.js';
import { CreateSkillDto, SkillsQueryDto, UpdateSkillDto } from './catalogs-request.dto.js';
import {
  CatalogDeletedEnvelopeDto,
  SkillEnvelopeDto,
  SkillListEnvelopeDto,
} from './catalogs-response.dto.js';

const errors = ApiErrorEnvelopeDto;
const adminRoles = [UserRole.Admin, UserRole.SuperAdmin] as const;

@ApiTags('Skills')
@Controller('skills')
@UseGuards(RolesGuard)
@ApiUnprocessableEntityResponse({ description: 'Corps invalide', type: errors })
export class SkillsController {
  constructor(
    private readonly listSkills: ListSkillsUseCase,
    private readonly createSkill: CreateSkillUseCase,
    private readonly updateSkill: UpdateSkillUseCase,
    private readonly deleteSkill: DeleteSkillUseCase,
  ) {}

  @Get()
  @Public()
  @ApiMessage('catalogs.skills.listed')
  @ApiOperation({ summary: 'Liste des compétences, filtre categoryId' })
  @ApiOkResponse({ type: SkillListEnvelopeDto })
  list(@Query() query: SkillsQueryDto) {
    return this.listSkills.execute(query.categoryId);
  }

  @Post()
  @ApiBearerAuth('access-token')
  @Roles(...adminRoles)
  @ApiMessage('catalogs.skills.created')
  @ApiOperation({ summary: 'Crée une compétence' })
  @ApiCreatedResponse({ type: SkillEnvelopeDto })
  @ApiUnauthorizedResponse({ type: errors })
  @ApiForbiddenResponse({ type: errors })
  @ApiNotFoundResponse({ description: 'Catégorie introuvable', type: errors })
  @ApiConflictResponse({ type: errors })
  create(@Body() body: CreateSkillDto) {
    return this.createSkill.execute(body);
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @Roles(...adminRoles)
  @ApiMessage('catalogs.skills.updated')
  @ApiOperation({ summary: 'Modifie une compétence' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: SkillEnvelopeDto })
  @ApiUnauthorizedResponse({ type: errors })
  @ApiForbiddenResponse({ type: errors })
  @ApiNotFoundResponse({ type: errors })
  @ApiConflictResponse({ type: errors })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateSkillDto) {
    return this.updateSkill.execute({ id, ...body });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @Roles(...adminRoles)
  @ApiMessage('catalogs.skills.deleted')
  @ApiOperation({ summary: 'Supprime (soft delete)' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: CatalogDeletedEnvelopeDto })
  @ApiUnauthorizedResponse({ type: errors })
  @ApiForbiddenResponse({ type: errors })
  @ApiNotFoundResponse({ type: errors })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.deleteSkill.execute(id);
  }
}
