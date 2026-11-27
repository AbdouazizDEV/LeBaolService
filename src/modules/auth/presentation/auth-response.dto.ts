import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../common/constants/user-role.js';
import { UserStatus } from '../../../common/constants/user-status.js';
import { BEARER_SCHEME } from '../../../common/constants/validation.js';

export class RegisteredAccountDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  userId!: string;

  @ApiProperty({ example: UserRole.Employer, enum: Object.values(UserRole) })
  role!: string;

  @ApiProperty({ example: UserStatus.Pending, enum: Object.values(UserStatus) })
  status!: string;

  @ApiProperty({ example: '+221771234567' })
  phone!: string;

  @ApiProperty({ example: '2026-11-24T01:00:00.000Z' })
  otpExpiresAt!: Date;
}

export class VerifiedAccountDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  userId!: string;

  @ApiProperty({ example: UserRole.Employer, enum: Object.values(UserRole) })
  role!: string;

  @ApiProperty({ example: UserStatus.Active, enum: Object.values(UserStatus) })
  status!: string;

  @ApiProperty({ example: '+221771234567' })
  phone!: string;
}

export class PublicUserDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  id!: string;

  @ApiProperty({ example: UserRole.Employer, enum: Object.values(UserRole) })
  role!: string;

  @ApiProperty({ example: UserStatus.Active, enum: Object.values(UserStatus) })
  status!: string;

  @ApiProperty({ example: '+221771234567' })
  phone!: string;

  @ApiProperty({ example: null, nullable: true })
  email!: string | null;

  @ApiProperty({ example: 'fr' })
  locale!: string;

  @ApiProperty({ example: 'Awa' })
  firstName!: string;

  @ApiProperty({ example: 'Diop' })
  lastName!: string;

  @ApiProperty({
    example: null,
    nullable: true,
    description: 'Identifiant média de la photo (module /media).',
  })
  photoMediaId!: string | null;

  @ApiProperty({
    example: 'https://res.cloudinary.com/demo/image/upload/v1/baol-service/photo.jpg',
    nullable: true,
    description: 'URL publique Cloudinary de la photo de profil.',
  })
  photoUrl!: string | null;
}

export class AuthTokensDto {
  @ApiProperty({ example: BEARER_SCHEME })
  tokenType!: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.access' })
  accessToken!: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh' })
  refreshToken!: string;

  @ApiProperty({ example: 900 })
  accessTokenExpiresIn!: number;

  @ApiProperty({ example: '2026-12-01T01:00:00.000Z' })
  refreshTokenExpiresAt!: Date;

  @ApiProperty({ type: PublicUserDto })
  user!: PublicUserDto;
}

export class AcceptedDto {
  @ApiProperty({ example: true })
  accepted!: true;
}

export class RevokedDto {
  @ApiProperty({ example: true })
  revoked!: true;
}

export class ResetPasswordResultDto {
  @ApiProperty({ example: true })
  reset!: true;
}

export class ChangedPasswordResultDto {
  @ApiProperty({ example: true })
  changed!: true;
}

export class RevokedSessionDto {
  @ApiProperty({ example: '8b6d1c20-6a4e-4f0a-9d3b-1c2e3f4a5b6c' })
  id!: string;

  @ApiProperty({ example: true })
  revoked!: true;
}

export class SessionDto {
  @ApiProperty({ example: '8b6d1c20-6a4e-4f0a-9d3b-1c2e3f4a5b6c' })
  id!: string;

  @ApiProperty({ example: true })
  current!: boolean;

  @ApiProperty({ example: '2026-11-24T01:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-11-24T01:00:00.000Z' })
  lastUsedAt!: Date;

  @ApiProperty({ example: '2026-12-01T01:00:00.000Z' })
  expiresAt!: Date;

  @ApiProperty({ example: 'BaolApp/1.0', nullable: true })
  userAgent!: string | null;

  @ApiProperty({ example: '102.16.0.1', nullable: true })
  ipAddress!: string | null;
}

class SuccessEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;
}

export class RegisteredAccountEnvelopeDto extends SuccessEnvelopeDto {
  @ApiProperty({ type: RegisteredAccountDto })
  data!: RegisteredAccountDto;

  @ApiProperty({ example: 'Un code de vérification a été envoyé par SMS.' })
  message!: string;
}

export class VerifiedAccountEnvelopeDto extends SuccessEnvelopeDto {
  @ApiProperty({ type: VerifiedAccountDto })
  data!: VerifiedAccountDto;

  @ApiProperty({ example: 'Le compte est activé.' })
  message!: string;
}

export class AcceptedEnvelopeDto extends SuccessEnvelopeDto {
  @ApiProperty({ type: AcceptedDto })
  data!: AcceptedDto;

  @ApiProperty({ example: 'Si un code est attendu, un nouveau SMS a été envoyé.' })
  message!: string;
}

export class AuthTokensEnvelopeDto extends SuccessEnvelopeDto {
  @ApiProperty({ type: AuthTokensDto })
  data!: AuthTokensDto;

  @ApiProperty({ example: 'Connexion réussie.' })
  message!: string;
}

export class RevokedEnvelopeDto extends SuccessEnvelopeDto {
  @ApiProperty({ type: RevokedDto })
  data!: RevokedDto;

  @ApiProperty({ example: 'La session a été fermée.' })
  message!: string;
}

export class ResetPasswordEnvelopeDto extends SuccessEnvelopeDto {
  @ApiProperty({ type: ResetPasswordResultDto })
  data!: ResetPasswordResultDto;

  @ApiProperty({ example: 'Le mot de passe a été réinitialisé.' })
  message!: string;
}

export class ChangedPasswordEnvelopeDto extends SuccessEnvelopeDto {
  @ApiProperty({ type: ChangedPasswordResultDto })
  data!: ChangedPasswordResultDto;

  @ApiProperty({ example: 'Le mot de passe a été modifié.' })
  message!: string;
}

export class RevokedSessionEnvelopeDto extends SuccessEnvelopeDto {
  @ApiProperty({ type: RevokedSessionDto })
  data!: RevokedSessionDto;

  @ApiProperty({ example: 'La session a été révoquée.' })
  message!: string;
}

export class SessionListEnvelopeDto extends SuccessEnvelopeDto {
  @ApiProperty({ type: SessionDto, isArray: true })
  data!: SessionDto[];
}
