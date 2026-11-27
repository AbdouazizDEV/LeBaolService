import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import {
  ADDRESS_LINE_MAX_LENGTH,
  CITY_MAX_LENGTH,
  DISTRICT_MAX_LENGTH,
  PAGINATION_QUERY_MAX_LIMIT,
  REGION_MAX_LENGTH,
} from '../../../common/constants/validation.js';

export class CreateEmployerProfileDto {
  @ApiProperty({ example: 'Dakar' })
  @IsString()
  @Length(1, CITY_MAX_LENGTH)
  city!: string;

  @ApiPropertyOptional({ example: 'Villa 12, Sacré-Cœur 3' })
  @IsOptional()
  @IsString()
  @Length(1, ADDRESS_LINE_MAX_LENGTH)
  addressLine?: string;

  @ApiPropertyOptional({ example: 'Sacré-Cœur' })
  @IsOptional()
  @IsString()
  @Length(1, DISTRICT_MAX_LENGTH)
  district?: string;

  @ApiPropertyOptional({ example: 'Dakar' })
  @IsOptional()
  @IsString()
  @Length(1, REGION_MAX_LENGTH)
  region?: string;

  @ApiPropertyOptional({ example: ['fr', 'wo'], type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  preferredLanguages?: string[];

  @ApiPropertyOptional({ example: 'Préférence pour une aide de jour.' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  householdSize?: number;
}

export class UpdateEmployerProfileDto {
  @ApiPropertyOptional({ example: 'Dakar' })
  @IsOptional()
  @IsString()
  @Length(1, CITY_MAX_LENGTH)
  city?: string;

  @ApiPropertyOptional({ example: 'Villa 12, Sacré-Cœur 3', nullable: true })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsString()
  @Length(1, ADDRESS_LINE_MAX_LENGTH)
  addressLine?: string | null;

  @ApiPropertyOptional({ example: 'Sacré-Cœur', nullable: true })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsString()
  @Length(1, DISTRICT_MAX_LENGTH)
  district?: string | null;

  @ApiPropertyOptional({ example: 'Dakar', nullable: true })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsString()
  @Length(1, REGION_MAX_LENGTH)
  region?: string | null;

  @ApiPropertyOptional({ example: ['fr', 'wo'], type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  preferredLanguages?: string[];

  @ApiPropertyOptional({ example: 'Préférence pour une aide de jour.', nullable: true })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsString()
  notes?: string | null;

  @ApiPropertyOptional({ example: 4, nullable: true })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  householdSize?: number | null;
}

export class FavoritesQueryDto {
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
