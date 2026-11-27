import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { JOB_CATEGORY_CODE_PATTERN } from '../../../common/constants/validation.js';

export class CreateJobCategoryDto {
  @ApiProperty({ example: 'menage' })
  @IsString()
  @Matches(JOB_CATEGORY_CODE_PATTERN)
  code!: string;

  @ApiProperty({ example: 'Ménage' })
  @IsString()
  @MaxLength(120)
  label!: string;

  @ApiPropertyOptional({ example: 'Entretien de la maison' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class UpdateJobCategoryDto {
  @ApiPropertyOptional({ example: 'menage' })
  @IsOptional()
  @IsString()
  @Matches(JOB_CATEGORY_CODE_PATTERN)
  code?: string;

  @ApiPropertyOptional({ example: 'Ménage à domicile' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  label?: string;

  @ApiPropertyOptional({ example: 'Entretien', nullable: true })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class CreateSkillDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  @IsUUID('4')
  categoryId!: string;

  @ApiProperty({ example: 'repassage' })
  @IsString()
  @Matches(JOB_CATEGORY_CODE_PATTERN)
  code!: string;

  @ApiProperty({ example: 'Repassage' })
  @IsString()
  @MaxLength(120)
  label!: string;
}

export class UpdateSkillDto {
  @ApiPropertyOptional({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  @IsOptional()
  @IsUUID('4')
  categoryId?: string;

  @ApiPropertyOptional({ example: 'repassage' })
  @IsOptional()
  @IsString()
  @Matches(JOB_CATEGORY_CODE_PATTERN)
  code?: string;

  @ApiPropertyOptional({ example: 'Repassage soigné' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  label?: string;
}

export class SkillsQueryDto {
  @ApiPropertyOptional({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  @IsOptional()
  @IsUUID('4')
  categoryId?: string;
}

export class CreateZoneDto {
  @ApiProperty({ example: 'dakar' })
  @IsString()
  @Matches(JOB_CATEGORY_CODE_PATTERN)
  code!: string;

  @ApiProperty({ example: 'Dakar' })
  @IsString()
  @MaxLength(120)
  label!: string;

  @ApiPropertyOptional({
    example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70',
    nullable: true,
    description: 'Parent ; null ou omis pour une zone racine.',
  })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsUUID('4')
  parentId?: string | null;
}

export class UpdateZoneDto {
  @ApiPropertyOptional({ example: 'dakar-plateau' })
  @IsOptional()
  @IsString()
  @Matches(JOB_CATEGORY_CODE_PATTERN)
  code?: string;

  @ApiPropertyOptional({ example: 'Plateau' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  label?: string;

  @ApiPropertyOptional({
    example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70',
    nullable: true,
  })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsUUID('4')
  parentId?: string | null;
}

export class ZonesQueryDto {
  @ApiPropertyOptional({
    example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70',
    description: 'Filtre enfants. Passez "root" pour les zones sans parent.',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }
    if (value === 'root' || value === 'null') {
      return null;
    }
    return value;
  })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsUUID('4')
  parentId?: string | null;
}
