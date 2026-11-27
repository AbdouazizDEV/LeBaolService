import { ApiProperty } from '@nestjs/swagger';

export class JobCategoryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ example: 'menage' })
  code!: string;

  @ApiProperty({ example: 'Ménage' })
  label!: string;

  @ApiProperty({ nullable: true })
  description!: string | null;

  @ApiProperty({ example: 0 })
  sortOrder!: number;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class JobCategoryEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: JobCategoryDto })
  data!: JobCategoryDto;

  @ApiProperty()
  message!: string;
}

export class JobCategoryListEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: [JobCategoryDto] })
  data!: JobCategoryDto[];

  @ApiProperty()
  message!: string;
}

export class SkillDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  categoryId!: string;

  @ApiProperty({ example: 'repassage' })
  code!: string;

  @ApiProperty({ example: 'Repassage' })
  label!: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class SkillEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: SkillDto })
  data!: SkillDto;

  @ApiProperty()
  message!: string;
}

export class SkillListEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: [SkillDto] })
  data!: SkillDto[];

  @ApiProperty()
  message!: string;
}

export class ZoneDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ nullable: true })
  parentId!: string | null;

  @ApiProperty({ example: 'dakar' })
  code!: string;

  @ApiProperty({ example: 'Dakar' })
  label!: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class ZoneEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: ZoneDto })
  data!: ZoneDto;

  @ApiProperty()
  message!: string;
}

export class ZoneListEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: [ZoneDto] })
  data!: ZoneDto[];

  @ApiProperty()
  message!: string;
}

export class CatalogDeletedEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: { id: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70', deleted: true } })
  data!: { id: string; deleted: true };

  @ApiProperty()
  message!: string;
}
