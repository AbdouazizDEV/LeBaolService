import { Inject, Injectable } from '@nestjs/common';
import type { MediaKind } from '../../../common/constants/media-kind.js';
import { OBJECT_STORAGE, type ObjectStorage } from '../../../shared/domain/object-storage.port.js';
import { MEDIA_POLICY, type MediaPolicy } from './media-policy.js';

@Injectable()
export class CreateUploadSignatureUseCase {
  constructor(
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
    @Inject(MEDIA_POLICY) private readonly policy: MediaPolicy,
  ) {}

  execute(input: { resourceType: MediaKind }) {
    return this.storage.createUploadSignature({
      folder: this.policy.folder,
      resourceType: input.resourceType,
    });
  }
}
