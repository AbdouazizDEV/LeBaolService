import { ApiProperty } from '@nestjs/swagger';
import { VerificationDocumentType } from '../../../common/constants/verification-document-type.js';
import { VerificationStatus } from '../../../common/constants/verification-status.js';

export class VerificationDocumentDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ example: VerificationDocumentType.IdentityCard })
  documentType!: string;

  @ApiProperty()
  mediaId!: string;

  @ApiProperty({ nullable: true })
  side!: string | null;

  @ApiProperty({ example: 'PENDING' })
  status!: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class VerificationDocumentEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: VerificationDocumentDto })
  data!: VerificationDocumentDto;

  @ApiProperty()
  message!: string;
}

export class VerificationDocumentListEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: { items: [] } })
  data!: { items: VerificationDocumentDto[] };

  @ApiProperty()
  message!: string;
}

export class VerificationReferenceDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ example: 'Awa Diop' })
  contactName!: string;

  @ApiProperty({ example: '+221771112233' })
  contactPhone!: string;

  @ApiProperty({ nullable: true })
  relationship!: string | null;

  @ApiProperty({ nullable: true })
  yearsWorked!: number | null;

  @ApiProperty({ nullable: true })
  notes!: string | null;

  @ApiProperty({ example: 'PENDING' })
  status!: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class VerificationReferenceEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ type: VerificationReferenceDto })
  data!: VerificationReferenceDto;

  @ApiProperty()
  message!: string;
}

export class VerificationReferenceListEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: { items: [] } })
  data!: { items: VerificationReferenceDto[] };

  @ApiProperty()
  message!: string;
}

export class VerificationDeletedEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: { id: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70', deleted: true } })
  data!: { id: string; deleted: true };

  @ApiProperty()
  message!: string;
}

export class SubmitVerificationEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({
    example: {
      verificationId: '3f1c2a64-0d7e-4b1a-9c2e-6b8a1d4e5f70',
      status: VerificationStatus.Pending,
      submittedAt: '2026-11-27T02:00:00.000Z',
      documentsCount: 1,
      referencesCount: 1,
    },
  })
  data!: Record<string, unknown>;

  @ApiProperty()
  message!: string;
}

export class VerificationStatusEnvelopeDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({
    example: {
      status: VerificationStatus.Pending,
      verifiedBadge: false,
      rejectionReason: null,
      changesRequestedNote: null,
      submittedAt: null,
      reviewedAt: null,
      documents: { total: 0, pending: 0, approved: 0 },
      references: { total: 0, pending: 0, verified: 0 },
    },
  })
  data!: Record<string, unknown>;

  @ApiProperty()
  message!: string;
}
