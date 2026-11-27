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
import { Roles } from '../../../shared/presentation/roles.decorator.js';
import { RolesGuard } from '../../../shared/presentation/roles.guard.js';
import { AddFavoriteUseCase } from '../application/add-favorite.use-case.js';
import { CreateEmployerProfileUseCase } from '../application/create-employer-profile.use-case.js';
import { GetEmployerByIdUseCase } from '../application/get-employer-by-id.use-case.js';
import { GetEmployerDashboardUseCase } from '../application/get-employer-dashboard.use-case.js';
import { GetMyEmployerProfileUseCase } from '../application/get-my-employer-profile.use-case.js';
import { ListFavoritesUseCase } from '../application/list-favorites.use-case.js';
import { RemoveFavoriteUseCase } from '../application/remove-favorite.use-case.js';
import { UpdateEmployerProfileUseCase } from '../application/update-employer-profile.use-case.js';
import type { AuthenticatedUser } from '../../auth/presentation/authenticated-user.js';
import { CurrentUser } from '../../auth/presentation/current-user.decorator.js';
import {
  CreateEmployerProfileDto,
  FavoritesQueryDto,
  UpdateEmployerProfileDto,
} from './employers-request.dto.js';
import {
  AdminEmployerEnvelopeDto,
  EmployerDashboardEnvelopeDto,
  EmployerProfileEnvelopeDto,
  FavoriteAddedEnvelopeDto,
  FavoriteRemovedEnvelopeDto,
  FavoritesPageEnvelopeDto,
} from './employers-response.dto.js';

const errors = ApiErrorEnvelopeDto;

@ApiTags('Employers')
@ApiBearerAuth('access-token')
@UseGuards(RolesGuard)
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide', type: errors })
@ApiForbiddenResponse({ description: 'Rôle insuffisant', type: errors })
@ApiUnprocessableEntityResponse({ description: 'Corps invalide', type: errors })
@Controller('employers')
export class EmployersController {
  constructor(
    private readonly createProfile: CreateEmployerProfileUseCase,
    private readonly getMyProfile: GetMyEmployerProfileUseCase,
    private readonly updateProfile: UpdateEmployerProfileUseCase,
    private readonly getDashboard: GetEmployerDashboardUseCase,
    private readonly listFavorites: ListFavoritesUseCase,
    private readonly addFavorite: AddFavoriteUseCase,
    private readonly removeFavorite: RemoveFavoriteUseCase,
    private readonly getEmployerById: GetEmployerByIdUseCase,
  ) {}

  @Post('me/profile')
  @Roles(UserRole.Employer)
  @ApiMessage('employers.profile.created')
  @ApiOperation({ summary: 'Crée le profil employeur (adresse, zone, préférences)' })
  @ApiCreatedResponse({ type: EmployerProfileEnvelopeDto })
  @ApiConflictResponse({ description: 'Profil déjà créé', type: errors })
  createMyProfile(@CurrentUser() user: AuthenticatedUser, @Body() body: CreateEmployerProfileDto) {
    return this.createProfile.execute({ userId: user.id, ...body });
  }

  @Get('me/profile')
  @Roles(UserRole.Employer)
  @ApiMessage('employers.profile.loaded')
  @ApiOperation({ summary: 'Lit son profil employeur' })
  @ApiOkResponse({ type: EmployerProfileEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Profil introuvable', type: errors })
  readMyProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.getMyProfile.execute(user.id);
  }

  @Patch('me/profile')
  @Roles(UserRole.Employer)
  @ApiMessage('employers.profile.updated')
  @ApiOperation({ summary: 'Modifie son profil employeur' })
  @ApiOkResponse({ type: EmployerProfileEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Profil introuvable', type: errors })
  patchMyProfile(@CurrentUser() user: AuthenticatedUser, @Body() body: UpdateEmployerProfileDto) {
    return this.updateProfile.execute({ userId: user.id, ...body });
  }

  @Get('me/dashboard')
  @Roles(UserRole.Employer)
  @ApiMessage('employers.dashboard.loaded')
  @ApiOperation({ summary: 'Résumé : placements, missions, abonnement, favoris' })
  @ApiOkResponse({ type: EmployerDashboardEnvelopeDto })
  dashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.getDashboard.execute(user.id);
  }

  @Get('me/favorites')
  @Roles(UserRole.Employer)
  @ApiMessage('employers.favorites.listed')
  @ApiOperation({ summary: 'Liste des profils employés favoris' })
  @ApiOkResponse({ type: FavoritesPageEnvelopeDto })
  favorites(@CurrentUser() user: AuthenticatedUser, @Query() query: FavoritesQueryDto) {
    return this.listFavorites.execute({
      employerUserId: user.id,
      page: query.page,
      limit: query.limit,
    });
  }

  @Post('me/favorites/:employeeId')
  @Roles(UserRole.Employer)
  @HttpCode(HttpStatus.OK)
  @ApiMessage('employers.favorites.added')
  @ApiOperation({ summary: 'Ajoute un favori' })
  @ApiParam({ name: 'employeeId', format: 'uuid' })
  @ApiOkResponse({ type: FavoriteAddedEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Employé introuvable', type: errors })
  @ApiConflictResponse({ description: 'Déjà en favori', type: errors })
  favorite(
    @CurrentUser() user: AuthenticatedUser,
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
  ) {
    return this.addFavorite.execute({
      employerUserId: user.id,
      employeeUserId: employeeId,
    });
  }

  @Delete('me/favorites/:employeeId')
  @Roles(UserRole.Employer)
  @HttpCode(HttpStatus.OK)
  @ApiMessage('employers.favorites.removed')
  @ApiOperation({ summary: 'Retire un favori' })
  @ApiParam({ name: 'employeeId', format: 'uuid' })
  @ApiOkResponse({ type: FavoriteRemovedEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Favori introuvable', type: errors })
  unfavorite(
    @CurrentUser() user: AuthenticatedUser,
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
  ) {
    return this.removeFavorite.execute({
      employerUserId: user.id,
      employeeUserId: employeeId,
    });
  }

  @Get(':employerId')
  @Roles(UserRole.Admin, UserRole.SuperAdmin)
  @ApiMessage('employers.admin.loaded')
  @ApiOperation({ summary: 'Consulte un employeur (admin)' })
  @ApiParam({ name: 'employerId', format: 'uuid' })
  @ApiOkResponse({ type: AdminEmployerEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Employeur introuvable', type: errors })
  byId(@Param('employerId', ParseUUIDPipe) employerId: string) {
    return this.getEmployerById.execute(employerId);
  }
}
