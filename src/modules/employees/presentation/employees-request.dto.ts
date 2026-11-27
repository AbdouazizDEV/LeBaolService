import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { AvailabilityStatus } from '../../../common/constants/availability-status.js';
import {
  JOB_CATEGORY_CODE_PATTERN,
  PAGINATION_QUERY_MAX_LIMIT,
  SKILL_CODE_PATTERN,
  TIME_HH_MM_PATTERN,
  WEEKDAY_MAX,
  WEEKDAY_MIN,
  ZONE_CODE_PATTERN,
} from '../../../common/constants/validation.js';

export class CreateEmployeeProfileDto {
  @ApiProperty({ example: 'menage' })
  @IsString()
  @Matches(JOB_CATEGORY_CODE_PATTERN)
  jobCategory!: string;

  @ApiProperty({ example: 3 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  yearsOfExperience!: number;

  @ApiProperty({ example: 150000, description: 'Montant entier (plus petite unité).' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  expectedSalaryAmount!: number;

  @ApiPropertyOptional({ example: 'XOF' })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @ApiPropertyOptional({ example: 'Expérience en garde d’enfants et ménage.' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ example: ['fr', 'wo'], type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  preferredLanguages?: string[];
}

export class UpdateEmployeeProfileDto {
  @ApiPropertyOptional({ example: 'cuisine' })
  @IsOptional()
  @IsString()
  @Matches(JOB_CATEGORY_CODE_PATTERN)
  jobCategory?: string;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  yearsOfExperience?: number;

  @ApiPropertyOptional({ example: 175000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  expectedSalaryAmount?: number;

  @ApiPropertyOptional({ example: 'XOF' })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @ApiPropertyOptional({ example: 'Disponible immédiatement.', nullable: true })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsString()
  bio?: string | null;

  @ApiPropertyOptional({ example: ['fr'], type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  preferredLanguages?: string[];
}

export class AvailabilitySlotDto {
  @ApiProperty({ example: 1, description: '1 = lundi … 7 = dimanche' })
  @Type(() => Number)
  @IsInt()
  @Min(WEEKDAY_MIN)
  @Max(WEEKDAY_MAX)
  dayOfWeek!: number;

  @ApiProperty({ example: '08:00' })
  @IsString()
  @Matches(TIME_HH_MM_PATTERN)
  startTime!: string;

  @ApiProperty({ example: '17:00' })
  @IsString()
  @Matches(TIME_HH_MM_PATTERN)
  endTime!: string;
}

export class UpdateAvailabilityDto {
  @ApiProperty({ example: AvailabilityStatus.Available, enum: Object.values(AvailabilityStatus) })
  @IsString()
  status!: string;

  @ApiPropertyOptional({ type: [AvailabilitySlotDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AvailabilitySlotDto)
  schedule?: AvailabilitySlotDto[];
}

export class ReplaceSkillsDto {
  @ApiProperty({ example: ['menage', 'repassage'], type: [String] })
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  @Matches(SKILL_CODE_PATTERN, { each: true })
  skills!: string[];
}

export class ReplaceZonesDto {
  @ApiProperty({ example: ['dakar-almadies', 'dakar-plateau'], type: [String] })
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  @Matches(ZONE_CODE_PATTERN, { each: true })
  zones!: string[];
}

export class EmployeesPaginationQueryDto {
  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ example: 20, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(PAGINATION_QUERY_MAX_LIMIT)
  limit?: number;
}
