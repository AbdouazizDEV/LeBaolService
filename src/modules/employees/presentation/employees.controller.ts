import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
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
import type { AuthenticatedUser } from '../../auth/presentation/authenticated-user.js';
import { CurrentUser } from '../../auth/presentation/current-user.decorator.js';
import { CreateEmployeeProfileUseCase } from '../application/create-employee-profile.use-case.js';
import { GetEmployeeDashboardUseCase } from '../application/get-employee-dashboard.use-case.js';
import { GetMyEarningsUseCase } from '../application/get-my-earnings.use-case.js';
import { GetMyEmployeeProfileUseCase } from '../application/get-my-employee-profile.use-case.js';
import { GetPublicEmployeeUseCase } from '../application/get-public-employee.use-case.js';
import { ListEmployeeReviewsUseCase } from '../application/list-employee-reviews.use-case.js';
import { ReplaceSkillsUseCase } from '../application/replace-skills.use-case.js';
import { ReplaceZonesUseCase } from '../application/replace-zones.use-case.js';
import { UpdateAvailabilityUseCase } from '../application/update-availability.use-case.js';
import { UpdateEmployeeProfileUseCase } from '../application/update-employee-profile.use-case.js';
import {
  CreateEmployeeProfileDto,
  EmployeesPaginationQueryDto,
  ReplaceSkillsDto,
  ReplaceZonesDto,
  UpdateAvailabilityDto,
  UpdateEmployeeProfileDto,
} from './employees-request.dto.js';
import {
  EmployeeDashboardEnvelopeDto,
  EmployeeEarningsEnvelopeDto,
  EmployeeProfileEnvelopeDto,
  EmployeeReviewsEnvelopeDto,
  PublicEmployeeEnvelopeDto,
} from './employees-response.dto.js';

const errors = ApiErrorEnvelopeDto;

@ApiTags('Employees')
@ApiBearerAuth('access-token')
@UseGuards(RolesGuard)
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide', type: errors })
@ApiForbiddenResponse({ description: 'Rôle insuffisant', type: errors })
@ApiUnprocessableEntityResponse({ description: 'Corps invalide', type: errors })
@Controller('employees')
export class EmployeesController {
  constructor(
    private readonly createProfile: CreateEmployeeProfileUseCase,
    private readonly getMyProfile: GetMyEmployeeProfileUseCase,
    private readonly updateProfile: UpdateEmployeeProfileUseCase,
    private readonly updateAvailability: UpdateAvailabilityUseCase,
    private readonly replaceSkills: ReplaceSkillsUseCase,
    private readonly replaceZones: ReplaceZonesUseCase,
    private readonly getDashboard: GetEmployeeDashboardUseCase,
    private readonly getEarnings: GetMyEarningsUseCase,
    private readonly getPublicEmployee: GetPublicEmployeeUseCase,
    private readonly listReviews: ListEmployeeReviewsUseCase,
  ) {}

  @Post('me/profile')
  @Roles(UserRole.Employee)
  @ApiMessage('employees.profile.created')
  @ApiOperation({ summary: 'Crée le profil (expérience, prétentions salariales)' })
  @ApiCreatedResponse({ type: EmployeeProfileEnvelopeDto })
  @ApiConflictResponse({ description: 'Profil déjà créé', type: errors })
  createMyProfile(@CurrentUser() user: AuthenticatedUser, @Body() body: CreateEmployeeProfileDto) {
    return this.createProfile.execute({ userId: user.id, ...body });
  }

  @Get('me/profile')
  @Roles(UserRole.Employee)
  @ApiMessage('employees.profile.loaded')
  @ApiOperation({ summary: 'Lit son profil' })
  @ApiOkResponse({ type: EmployeeProfileEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Profil introuvable', type: errors })
  readMyProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.getMyProfile.execute(user.id);
  }

  @Patch('me/profile')
  @Roles(UserRole.Employee)
  @ApiMessage('employees.profile.updated')
  @ApiOperation({ summary: 'Modifie son profil' })
  @ApiOkResponse({ type: EmployeeProfileEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Profil introuvable', type: errors })
  patchMyProfile(@CurrentUser() user: AuthenticatedUser, @Body() body: UpdateEmployeeProfileDto) {
    return this.updateProfile.execute({ userId: user.id, ...body });
  }

  @Patch('me/availability')
  @Roles(UserRole.Employee)
  @ApiMessage('employees.availability.updated')
  @ApiOperation({ summary: 'Met à jour ses disponibilités' })
  @ApiOkResponse({ type: EmployeeProfileEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Profil introuvable', type: errors })
  patchAvailability(@CurrentUser() user: AuthenticatedUser, @Body() body: UpdateAvailabilityDto) {
    return this.updateAvailability.execute({
      userId: user.id,
      status: body.status,
      schedule: body.schedule,
    });
  }

  @Put('me/skills')
  @Roles(UserRole.Employee)
  @ApiMessage('employees.skills.updated')
  @ApiOperation({ summary: 'Remplace ses compétences' })
  @ApiOkResponse({ type: EmployeeProfileEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Profil introuvable', type: errors })
  putSkills(@CurrentUser() user: AuthenticatedUser, @Body() body: ReplaceSkillsDto) {
    return this.replaceSkills.execute({ userId: user.id, skills: body.skills });
  }

  @Put('me/zones')
  @Roles(UserRole.Employee)
  @ApiMessage('employees.zones.updated')
  @ApiOperation({ summary: 'Remplace ses zones de mobilité' })
  @ApiOkResponse({ type: EmployeeProfileEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Profil introuvable', type: errors })
  putZones(@CurrentUser() user: AuthenticatedUser, @Body() body: ReplaceZonesDto) {
    return this.replaceZones.execute({ userId: user.id, zones: body.zones });
  }

  @Get('me/dashboard')
  @Roles(UserRole.Employee)
  @ApiMessage('employees.dashboard.loaded')
  @ApiOperation({ summary: 'Résumé : propositions, missions, notes' })
  @ApiOkResponse({ type: EmployeeDashboardEnvelopeDto })
  dashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.getDashboard.execute(user.id);
  }

  @Get('me/earnings')
  @Roles(UserRole.Employee)
  @ApiMessage('employees.earnings.loaded')
  @ApiOperation({ summary: 'Paiements reçus et historique' })
  @ApiOkResponse({ type: EmployeeEarningsEnvelopeDto })
  earnings(@CurrentUser() user: AuthenticatedUser, @Query() query: EmployeesPaginationQueryDto) {
    return this.getEarnings.execute({
      userId: user.id,
      page: query.page,
      limit: query.limit,
    });
  }

  @Get(':employeeId/reviews')
  @Roles(UserRole.Employer, UserRole.Admin, UserRole.SuperAdmin)
  @ApiMessage('employees.reviews.listed')
  @ApiOperation({ summary: "Avis vérifiés d'un employé" })
  @ApiParam({ name: 'employeeId', format: 'uuid' })
  @ApiOkResponse({ type: EmployeeReviewsEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Employé introuvable', type: errors })
  reviews(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @Query() query: EmployeesPaginationQueryDto,
  ) {
    return this.listReviews.execute({
      employeeUserId: employeeId,
      page: query.page,
      limit: query.limit,
    });
  }

  @Get(':employeeId')
  @Roles(UserRole.Employer, UserRole.Admin, UserRole.SuperAdmin)
  @ApiMessage('employees.public.loaded')
  @ApiOperation({ summary: 'Fiche publique vérifiée, sans contact' })
  @ApiParam({ name: 'employeeId', format: 'uuid' })
  @ApiOkResponse({ type: PublicEmployeeEnvelopeDto })
  @ApiNotFoundResponse({ description: 'Employé introuvable ou non vérifié', type: errors })
  byId(@Param('employeeId', ParseUUIDPipe) employeeId: string) {
    return this.getPublicEmployee.execute(employeeId);
  }
}
