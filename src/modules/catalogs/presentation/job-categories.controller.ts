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
  CreateJobCategoryUseCase,
  DeleteJobCategoryUseCase,
  GetJobCategoryUseCase,
  ListJobCategoriesUseCase,
  UpdateJobCategoryUseCase,
} from '../application/job-categories.use-cases.js';
import { CreateJobCategoryDto, UpdateJobCategoryDto } from './catalogs-request.dto.js';
import {
  CatalogDeletedEnvelopeDto,
  JobCategoryEnvelopeDto,
  JobCategoryListEnvelopeDto,
} from './catalogs-response.dto.js';

const errors = ApiErrorEnvelopeDto;
const adminRoles = [UserRole.Admin, UserRole.SuperAdmin] as const;

@ApiTags('Job categories')
@Controller('job-categories')
@UseGuards(RolesGuard)
@ApiUnprocessableEntityResponse({ description: 'Corps invalide', type: errors })
export class JobCategoriesController {
  constructor(
    private readonly listCategories: ListJobCategoriesUseCase,
    private readonly getCategory: GetJobCategoryUseCase,
    private readonly createCategory: CreateJobCategoryUseCase,
    private readonly updateCategory: UpdateJobCategoryUseCase,
    private readonly deleteCategory: DeleteJobCategoryUseCase,
  ) {}

  @Get()
  @Public()
  @ApiMessage('catalogs.job_categories.listed')
  @ApiOperation({ summary: 'Liste des types de poste' })
  @ApiOkResponse({ type: JobCategoryListEnvelopeDto })
  list() {
    return this.listCategories.execute();
  }

  @Get(':id')
  @Public()
  @ApiMessage('catalogs.job_categories.loaded')
  @ApiOperation({ summary: "Détail d'un type de poste" })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: JobCategoryEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Catégorie introuvable', type: errors })
  byId(@Param('id', ParseUUIDPipe) id: string) {
    return this.getCategory.execute(id);
  }

  @Post()
  @ApiBearerAuth('access-token')
  @Roles(...adminRoles)
  @ApiMessage('catalogs.job_categories.created')
  @ApiOperation({ summary: 'Crée un type de poste' })
  @ApiCreatedResponse({ type: JobCategoryEnvelopeDto })
  @ApiUnauthorizedResponse({ type: errors })
  @ApiForbiddenResponse({ type: errors })
  @ApiConflictResponse({ description: 'Code déjà utilisé', type: errors })
  create(@Body() body: CreateJobCategoryDto) {
    return this.createCategory.execute(body);
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @Roles(...adminRoles)
  @ApiMessage('catalogs.job_categories.updated')
  @ApiOperation({ summary: 'Modifie un type de poste' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: JobCategoryEnvelopeDto })
  @ApiUnauthorizedResponse({ type: errors })
  @ApiForbiddenResponse({ type: errors })
  @ApiNotFoundResponse({ type: errors })
  @ApiConflictResponse({ type: errors })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateJobCategoryDto) {
    return this.updateCategory.execute({ id, ...body });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @Roles(...adminRoles)
  @ApiMessage('catalogs.job_categories.deleted')
  @ApiOperation({ summary: 'Supprime (soft delete)' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: CatalogDeletedEnvelopeDto })
  @ApiUnauthorizedResponse({ type: errors })
  @ApiForbiddenResponse({ type: errors })
  @ApiNotFoundResponse({ type: errors })
  @ApiConflictResponse({ description: 'Catégorie encore liée à des compétences', type: errors })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.deleteCategory.execute(id);
  }
}
