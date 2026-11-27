import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { DocumentSide } from '../../../common/constants/document-side.js';
import { VerificationDocumentType } from '../../../common/constants/verification-document-type.js';
import {
  PERSON_NAME_MAX_LENGTH,
  PHONE_E164_PATTERN,
} from '../../../common/constants/validation.js';

export class DepositDocumentDto {
  @ApiProperty({
    example: VerificationDocumentType.IdentityCard,
    enum: Object.values(VerificationDocumentType),
  })
  @IsString()
  documentType!: string;

  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  @IsUUID('4')
  mediaId!: string;

  @ApiPropertyOptional({
    example: DocumentSide.Front,
    enum: Object.values(DocumentSide),
    nullable: true,
  })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsString()
  side?: string | null;
}

export class AddReferenceDto {
  @ApiProperty({ example: 'Awa Diop' })
  @IsString()
  @Length(1, PERSON_NAME_MAX_LENGTH)
  contactName!: string;

  @ApiProperty({ example: '+221771112233' })
  @IsString()
  @Matches(PHONE_E164_PATTERN)
  contactPhone!: string;

  @ApiPropertyOptional({ example: 'Ancien employeur — femme de ménage' })
  @IsOptional()
  @IsString()
  relationship?: string;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(50)
  yearsWorked?: number;

  @ApiPropertyOptional({ example: 'Toujours ponctuelle et soigneuse.' })
  @IsOptional()
  @IsString()
  notes?: string;
}
