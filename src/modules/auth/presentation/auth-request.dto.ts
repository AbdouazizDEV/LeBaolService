import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsString, Length, Matches, Validate, ValidateIf } from 'class-validator';
import { OtpPurpose } from '../../../common/constants/otp-purpose.js';
import {
  OTP_CODE_MAX_LENGTH,
  OTP_CODE_MIN_LENGTH,
  OTP_DIGITS_PATTERN,
  PERSON_NAME_MAX_LENGTH,
  PHONE_E164_PATTERN,
} from '../../../common/constants/validation.js';
import { PasswordLengthConstraint } from '../../../shared/presentation/password-length.constraint.js';
import { SupportedLocaleConstraint } from '../../../shared/presentation/supported-locale.constraint.js';

export class RegisterAccountDto {
  @ApiProperty({ example: '+221771234567' })
  @IsString()
  @Matches(PHONE_E164_PATTERN)
  phone!: string;

  @ApiProperty({
    example: 'Maison-Baol-2026',
    description: 'Longueur bornée par PASSWORD_MIN_LENGTH et PASSWORD_MAX_LENGTH.',
  })
  @IsString()
  @Validate(PasswordLengthConstraint)
  password!: string;

  @ApiProperty({ example: 'Awa' })
  @IsString()
  @Length(1, PERSON_NAME_MAX_LENGTH)
  firstName!: string;

  @ApiProperty({ example: 'Diop' })
  @IsString()
  @Length(1, PERSON_NAME_MAX_LENGTH)
  lastName!: string;

  @ApiPropertyOptional({ example: 'fr' })
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsString()
  @Validate(SupportedLocaleConstraint)
  locale?: string;
}

export class VerifyOtpDto {
  @ApiProperty({ example: '+221771234567' })
  @IsString()
  @Matches(PHONE_E164_PATTERN)
  phone!: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @Length(OTP_CODE_MIN_LENGTH, OTP_CODE_MAX_LENGTH)
  @Matches(OTP_DIGITS_PATTERN)
  code!: string;
}

export class ResendOtpDto {
  @ApiProperty({ example: '+221771234567' })
  @IsString()
  @Matches(PHONE_E164_PATTERN)
  phone!: string;

  @ApiProperty({ example: OtpPurpose.Registration, enum: Object.values(OtpPurpose) })
  @IsIn(Object.values(OtpPurpose))
  purpose!: OtpPurpose;
}

export class LoginDto {
  @ApiProperty({ example: '+221771234567' })
  @IsString()
  @Matches(PHONE_E164_PATTERN)
  phone!: string;

  @ApiProperty({ example: 'Maison-Baol-2026' })
  @IsString()
  password!: string;
}

export class AdminLoginDto {
  @ApiProperty({ example: 'tech@baol.sn' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Maison-Baol-2026' })
  @IsString()
  password!: string;
}

export class RefreshTokenDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh' })
  @IsString()
  @Length(1, 4096)
  refreshToken!: string;
}

export class LogoutDto extends RefreshTokenDto {}

export class ForgotPasswordDto {
  @ApiProperty({ example: '+221771234567' })
  @IsString()
  @Matches(PHONE_E164_PATTERN)
  phone!: string;
}

export class ResetPasswordDto extends VerifyOtpDto {
  @ApiProperty({
    example: 'Maison-Baol-2027',
    description: 'Longueur bornée par PASSWORD_MIN_LENGTH et PASSWORD_MAX_LENGTH.',
  })
  @IsString()
  @Validate(PasswordLengthConstraint)
  newPassword!: string;
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'Maison-Baol-2026' })
  @IsString()
  currentPassword!: string;

  @ApiProperty({
    example: 'Maison-Baol-2027',
    description: 'Longueur bornée par PASSWORD_MIN_LENGTH et PASSWORD_MAX_LENGTH.',
  })
  @IsString()
  @Validate(PasswordLengthConstraint)
  newPassword!: string;
}
