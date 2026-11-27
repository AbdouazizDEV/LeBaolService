import { ApiProperty } from '@nestjs/swagger';
import { AccountDeletionStatus } from '../../../common/constants/account-deletion-status.js';
import { ConsentType } from '../../../common/constants/consent-type.js';
import { DataExportStatus } from '../../../common/constants/data-export-status.js';
import { PublicUserDto } from '../../auth/presentation/auth-response.dto.js';

export class PublicUserEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: PublicUserDto })
  data!: PublicUserDto;

  @ApiProperty({ example: 'Profil mis à jour.' })
  message?: string;
}

export class PhoneChangeRequestedDto {
  @ApiProperty({ example: true })
  accepted!: true;

  @ApiProperty({ example: '2026-11-26T10:30:00.000Z' })
  expiresAt!: Date;
}

export class PhoneChangeRequestedEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: PhoneChangeRequestedDto })
  data!: PhoneChangeRequestedDto;

  @ApiProperty({ example: 'Un code a été envoyé au nouveau numéro.' })
  message?: string;
}

export class ConsentItemDto {
  @ApiProperty({ example: ConsentType.MarketingSms, enum: Object.values(ConsentType) })
  type!: string;

  @ApiProperty({ example: true })
  granted!: boolean;

  @ApiProperty({ example: '1.0.0' })
  policyVersion!: string;

  @ApiProperty({ example: '2026-11-26T10:00:00.000Z', nullable: true })
  updatedAt!: Date | null;
}

export class ConsentsDto {
  @ApiProperty({ example: '1.0.0' })
  policyVersion!: string;

  @ApiProperty({ type: [ConsentItemDto] })
  items!: ConsentItemDto[];
}

export class ConsentsEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: ConsentsDto })
  data!: ConsentsDto;

  @ApiProperty({ example: 'Consentements mis à jour.' })
  message?: string;
}

export class DataExportRequestedDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  id!: string;

  @ApiProperty({ example: DataExportStatus.Requested, enum: Object.values(DataExportStatus) })
  status!: string;

  @ApiProperty({ example: '2026-11-26T10:00:00.000Z' })
  requestedAt!: Date;

  @ApiProperty({ example: '2026-12-03T10:00:00.000Z' })
  expiresAt!: Date;
}

export class DataExportRequestedEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: DataExportRequestedDto })
  data!: DataExportRequestedDto;

  @ApiProperty({ example: 'La demande d’export a été enregistrée.' })
  message?: string;
}

export class AccountDeletionRequestedDto {
  @ApiProperty({ example: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70' })
  id!: string;

  @ApiProperty({
    example: AccountDeletionStatus.Scheduled,
    enum: Object.values(AccountDeletionStatus),
  })
  status!: string;

  @ApiProperty({ example: '2026-12-26T10:00:00.000Z' })
  scheduledFor!: Date;
}

export class AccountDeletionRequestedEnvelopeDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: AccountDeletionRequestedDto })
  data!: AccountDeletionRequestedDto;

  @ApiProperty({ example: 'La suppression du compte a été planifiée.' })
  message?: string;
}
