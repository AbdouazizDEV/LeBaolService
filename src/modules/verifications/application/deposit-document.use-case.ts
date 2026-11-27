import { Inject, Injectable } from '@nestjs/common';
import { MediaKind } from '../../../common/constants/media-kind.js';
import { VerificationDocumentStatus } from '../../../common/constants/verification-document-status.js';
import type { Clock } from '../../../shared/domain/clock.port.js';
import { CLOCK } from '../../../shared/domain/clock.port.js';
import type { FieldEncryptor } from '../../../shared/domain/field-encryptor.port.js';
import { FIELD_ENCRYPTOR } from '../../../shared/domain/field-encryptor.port.js';
import type { UuidGenerator } from '../../../shared/domain/uuid-generator.port.js';
import { UUID_GENERATOR } from '../../../shared/domain/uuid-generator.port.js';
import {
  MEDIA_ASSET_REPOSITORY,
  type MediaAssetRepository,
} from '../../media/domain/media-asset.js';
import {
  VERIFICATION_CASE_REPOSITORY,
  type VerificationCaseRepository,
} from '../domain/verification-case.js';
import {
  VERIFICATION_DOCUMENT_REPOSITORY,
  type VerificationDocumentRepository,
} from '../domain/verification-document.js';
import { verificationMediaInvalid } from '../domain/verifications.errors.js';
import { ensureOpenVerificationCase } from './ensure-verification-case.js';
import {
  assertDocumentSide,
  assertDocumentType,
  toDocumentView,
  type VerificationDocumentView,
} from './verification.mapper.js';

@Injectable()
export class DepositDocumentUseCase {
  constructor(
    @Inject(VERIFICATION_CASE_REPOSITORY) private readonly cases: VerificationCaseRepository,
    @Inject(VERIFICATION_DOCUMENT_REPOSITORY)
    private readonly documents: VerificationDocumentRepository,
    @Inject(MEDIA_ASSET_REPOSITORY) private readonly media: MediaAssetRepository,
    @Inject(FIELD_ENCRYPTOR) private readonly encryptor: FieldEncryptor,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(UUID_GENERATOR) private readonly uuids: UuidGenerator,
  ) {}

  async execute(input: {
    userId: string;
    documentType: string;
    mediaId: string;
    side?: string | null;
  }): Promise<VerificationDocumentView> {
    const verificationCase = await ensureOpenVerificationCase({
      userId: input.userId,
      cases: this.cases,
      clock: this.clock,
      uuids: this.uuids,
    });

    const asset = await this.media.findById(input.mediaId);
    if (!asset || asset.ownerUserId !== input.userId || asset.kind !== MediaKind.Image) {
      throw verificationMediaInvalid();
    }

    const now = this.clock.now();
    const document = {
      id: this.uuids.next(),
      caseId: verificationCase.id,
      userId: input.userId,
      mediaId: asset.id,
      documentType: assertDocumentType(input.documentType),
      side: assertDocumentSide(input.side),
      status: VerificationDocumentStatus.Pending,
      encryptedMediaUrl: this.encryptor.encrypt(asset.url),
      createdAt: now,
      updatedAt: now,
    };
    await this.documents.insert(document);
    return toDocumentView(document);
  }
}
