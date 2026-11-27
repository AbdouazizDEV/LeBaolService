import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Validate,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ConsentType } from '../../../common/constants/consent-type.js';
import {
  OTP_CODE_MAX_LENGTH,
  OTP_CODE_MIN_LENGTH,
  OTP_DIGITS_PATTERN,
  PERSON_NAME_MAX_LENGTH,
  PHONE_E164_PATTERN,
} from '../../../common/constants/validation.js';
import { SupportedLocaleConstraint } from '../../../shared/presentation/supported-locale.constraint.js';

export class UpdateMyAccountDto {
  @ApiPropertyOptional({ example: 'Awa' })
  @IsOptional()
  @IsString()
  @Length(1, PERSON_NAME_MAX_LENGTH)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Diop' })
  @IsOptional()
  @IsString()
  @Length(1, PERSON_NAME_MAX_LENGTH)
  lastName?: string;

  @ApiPropertyOptional({ example: 'fr' })
  @IsOptional()
  @IsString()
  @Validate(SupportedLocaleConstraint)
  locale?: string;

  @ApiPropertyOptional({
    example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70',
    nullable: true,
    description: 'Identifiant média de la photo, ou null pour la retirer.',
  })
  @ValidateIf((_, value: unknown) => value !== undefined && value !== null)
  @IsUUID('4')
  photoMediaId?: string | null;
}

export class RequestPhoneChangeDto {
  @ApiProperty({ example: '+221781112233' })
  @IsString()
  @Matches(PHONE_E164_PATTERN)
  newPhone!: string;
}

export class ConfirmPhoneChangeDto {
  @ApiProperty({ example: '+221781112233' })
  @IsString()
  @Matches(PHONE_E164_PATTERN)
  newPhone!: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @Length(OTP_CODE_MIN_LENGTH, OTP_CODE_MAX_LENGTH)
  @Matches(OTP_DIGITS_PATTERN)
  code!: string;
}

export class ConsentUpdateItemDto {
  @ApiProperty({ example: ConsentType.MarketingSms, enum: Object.values(ConsentType) })
  @IsString()
  type!: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  granted!: boolean;
}

export class UpdateConsentsDto {
  @ApiProperty({ type: [ConsentUpdateItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ConsentUpdateItemDto)
  consents!: ConsentUpdateItemDto[];
}

export class RequestAccountDeletionDto {
  @ApiPropertyOptional({ example: 'Je n’utilise plus le service.' })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  reason?: string;
}
