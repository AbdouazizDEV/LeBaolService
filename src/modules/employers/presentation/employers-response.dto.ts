import { ApiProperty } from '@nestjs/swagger';
import { PublicUserDto } from '../../auth/presentation/auth-response.dto.js';

export class EmployerProfileDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  id!: string;

  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  userId!: string;

  @ApiProperty({ example: 'Villa 12, Sacré-Cœur 3', nullable: true })
  addressLine!: string | null;

  @ApiProperty({ example: 'Dakar' })
  city!: string;

  @ApiProperty({ example: 'Sacré-Cœur', nullable: true })
  district!: string | null;

  @ApiProperty({ example: 'Dakar', nullable: true })
  region!: string | null;

  @ApiProperty({ example: ['fr', 'wo'], type: [String] })
  preferredLanguages!: string[];

  @ApiProperty({ example: 'Préférence pour une aide de jour.', nullable: true })
  notes!: string | null;

  @ApiProperty({ example: 4, nullable: true })
  householdSize!: number | null;

  @ApiProperty({ example: '2026-11-26T10:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-11-26T10:00:00.000Z' })
  updatedAt!: Date;
}

export class EmployerProfileEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: EmployerProfileDto })
  data!: EmployerProfileDto;

  @ApiProperty({ example: 'Profil employeur créé.' })
  message?: string;
}

export class PlacementSummaryDto {
  @ApiProperty({ example: 0 })
  requested!: number;

  @ApiProperty({ example: 0 })
  accepted!: number;

  @ApiProperty({ example: 0 })
  feePending!: number;

  @ApiProperty({ example: 0 })
  feePaid!: number;

  @ApiProperty({ example: 0 })
  finalized!: number;
}

export class MissionSummaryDto {
  @ApiProperty({ example: 0 })
  active!: number;

  @ApiProperty({ example: 0 })
  completed!: number;
}

export class EmployerDashboardDto {
  @ApiProperty({ example: true })
  profileComplete!: boolean;

  @ApiProperty({ type: PlacementSummaryDto })
  placements!: PlacementSummaryDto;

  @ApiProperty({ type: MissionSummaryDto })
  missions!: MissionSummaryDto;

  @ApiProperty({
    example: null,
    nullable: true,
    type: 'object',
    additionalProperties: true,
    description: 'Abonnement — null en phase 1 (module subscriptions non branché).',
  })
  subscription!: Record<string, never> | null;

  @ApiProperty({ example: 2 })
  favoritesCount!: number;
}

export class EmployerDashboardEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: EmployerDashboardDto })
  data!: EmployerDashboardDto;

  @ApiProperty({ example: 'Tableau de bord récupéré.' })
  message?: string;
}

export class FavoriteEmployeeDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  employeeId!: string;

  @ApiProperty({ example: 'Moussa' })
  firstName!: string;

  @ApiProperty({ example: 'Ndiaye' })
  lastName!: string;

  @ApiProperty({ example: 'fr' })
  locale!: string;

  @ApiProperty({ example: null, nullable: true })
  photoMediaId!: string | null;

  @ApiProperty({ example: '2026-11-26T10:00:00.000Z' })
  favoritedAt!: Date;
}

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 1 })
  total!: number;

  @ApiProperty({ example: 1 })
  totalPages!: number;
}

export class FavoritesPageDto {
  @ApiProperty({ type: [FavoriteEmployeeDto] })
  items!: FavoriteEmployeeDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}

export class FavoritesPageEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: FavoritesPageDto })
  data!: FavoritesPageDto;

  @ApiProperty({ example: 'Favoris récupérés.' })
  message?: string;
}

export class FavoriteAddedDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  employeeId!: string;

  @ApiProperty({ example: '2026-11-26T10:00:00.000Z' })
  favoritedAt!: Date;
}

export class FavoriteAddedEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: FavoriteAddedDto })
  data!: FavoriteAddedDto;

  @ApiProperty({ example: 'Favori ajouté.' })
  message?: string;
}

export class FavoriteRemovedDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  employeeId!: string;

  @ApiProperty({ example: true })
  removed!: true;
}

export class FavoriteRemovedEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: FavoriteRemovedDto })
  data!: FavoriteRemovedDto;

  @ApiProperty({ example: 'Favori retiré.' })
  message?: string;
}

export class AdminEmployerDto {
  @ApiProperty({ type: PublicUserDto })
  user!: PublicUserDto;

  @ApiProperty({ type: EmployerProfileDto, nullable: true })
  profile!: EmployerProfileDto | null;
}

export class AdminEmployerEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: AdminEmployerDto })
  data!: AdminEmployerDto;

  @ApiProperty({ example: 'Employeur récupéré.' })
  message?: string;
}
