/* eslint-disable @typescript-eslint/require-await -- doubles synchrones des ports async */
import { MediaKind } from '../../../common/constants/media-kind.js';
import { UserRole } from '../../../common/constants/user-role.js';
import { VerificationDocumentStatus } from '../../../common/constants/verification-document-status.js';
import { VerificationDocumentType } from '../../../common/constants/verification-document-type.js';
import { VerificationReferenceStatus } from '../../../common/constants/verification-reference-status.js';
import { VerificationStatus } from '../../../common/constants/verification-status.js';
import type {
  EmployeeProfile,
  EmployeeProfileRepository,
} from '../../employees/domain/employee-profile.js';
import type { MediaAsset, MediaAssetRepository } from '../../media/domain/media-asset.js';
import type { VerificationCase, VerificationCaseRepository } from '../domain/verification-case.js';
import type {
  VerificationDocument,
  VerificationDocumentRepository,
} from '../domain/verification-document.js';
import type {
  VerificationReference,
  VerificationReferenceRepository,
} from '../domain/verification-reference.js';
import { AddReferenceUseCase } from './add-reference.use-case.js';
import { DeleteDocumentUseCase } from './delete-document.use-case.js';
import { DepositDocumentUseCase } from './deposit-document.use-case.js';
import { GetMyVerificationStatusUseCase } from './get-my-verification-status.use-case.js';
import { ListMyDocumentsUseCase } from './list-my-documents.use-case.js';
import { SubmitVerificationUseCase } from './submit-verification.use-case.js';
import type { VerificationsPolicy } from './verifications-policy.js';

const policy: VerificationsPolicy = {
  minIdentityDocuments: 1,
  minReferences: 1,
  referenceNotesMaxLength: 500,
  relationshipMaxLength: 120,
  yearsWorkedMax: 50,
};

class FakeClock {
  now(): Date {
    return new Date('2026-11-27T02:00:00.000Z');
  }
}

class SequenceIds {
  private n = 0;
  next(): string {
    this.n += 1;
    return `00000000-0000-4000-8000-${this.n.toString().padStart(12, '0')}`;
  }
}

class MemoryCases implements VerificationCaseRepository {
  rows: VerificationCase[] = [];
  async findByUserId(userId: string): Promise<VerificationCase | null> {
    return this.rows.find((row) => row.userId === userId) ?? null;
  }
  async findById(id: string): Promise<VerificationCase | null> {
    return this.rows.find((row) => row.id === id) ?? null;
  }
  async insert(row: VerificationCase): Promise<void> {
    this.rows.push({ ...row });
  }
  async update(row: VerificationCase): Promise<void> {
    const index = this.rows.findIndex((item) => item.id === row.id);
    this.rows[index] = { ...row };
  }
}

class MemoryDocuments implements VerificationDocumentRepository {
  rows: VerificationDocument[] = [];
  async listByUserId(userId: string): Promise<VerificationDocument[]> {
    return this.rows.filter((row) => row.userId === userId);
  }
  async findById(id: string): Promise<VerificationDocument | null> {
    return this.rows.find((row) => row.id === id) ?? null;
  }
  async insert(document: VerificationDocument): Promise<void> {
    this.rows.push({ ...document });
  }
  async delete(id: string): Promise<void> {
    this.rows = this.rows.filter((row) => row.id !== id);
  }
  async countByUserId(userId: string): Promise<number> {
    return this.rows.filter((row) => row.userId === userId).length;
  }
  async countByUserIdAndStatuses(
    userId: string,
    statuses: readonly VerificationDocumentStatus[],
  ): Promise<number> {
    return this.rows.filter((row) => row.userId === userId && statuses.includes(row.status)).length;
  }
  async countIdentityByUserId(userId: string): Promise<number> {
    return this.rows.filter(
      (row) =>
        row.userId === userId &&
        [
          VerificationDocumentType.IdentityCard,
          VerificationDocumentType.Passport,
          VerificationDocumentType.ResidencePermit,
        ].includes(row.documentType),
    ).length;
  }
}

class MemoryReferences implements VerificationReferenceRepository {
  rows: VerificationReference[] = [];
  async listByUserId(userId: string): Promise<VerificationReference[]> {
    return this.rows.filter((row) => row.userId === userId);
  }
  async findById(id: string): Promise<VerificationReference | null> {
    return this.rows.find((row) => row.id === id) ?? null;
  }
  async insert(reference: VerificationReference): Promise<void> {
    this.rows.push({ ...reference });
  }
  async delete(id: string): Promise<void> {
    this.rows = this.rows.filter((row) => row.id !== id);
  }
  async countByUserId(userId: string): Promise<number> {
    return this.rows.filter((row) => row.userId === userId).length;
  }
  async countByUserIdAndStatuses(
    userId: string,
    statuses: readonly VerificationReferenceStatus[],
  ): Promise<number> {
    return this.rows.filter((row) => row.userId === userId && statuses.includes(row.status)).length;
  }
}

class MemoryMedia implements MediaAssetRepository {
  rows = new Map<string, MediaAsset>();
  async insert(asset: MediaAsset): Promise<void> {
    this.rows.set(asset.id, asset);
  }
  async findById(id: string): Promise<MediaAsset | null> {
    return this.rows.get(id) ?? null;
  }
  async listByOwner(): Promise<MediaAsset[]> {
    return [];
  }
  async delete(): Promise<void> {}
}

class MemoryProfiles implements EmployeeProfileRepository {
  rows = new Map<string, EmployeeProfile>();
  async findByUserId(userId: string): Promise<EmployeeProfile | null> {
    return this.rows.get(userId) ?? null;
  }
  async findById(): Promise<EmployeeProfile | null> {
    return null;
  }
  async insert(): Promise<void> {}
  async update(profile: EmployeeProfile): Promise<void> {
    this.rows.set(profile.userId, { ...profile });
  }
  async replaceSkills(): Promise<void> {}
  async replaceZones(): Promise<void> {}
}

describe('Verifications use-cases', () => {
  const clock = new FakeClock();
  const uuids = new SequenceIds();
  const cases = new MemoryCases();
  const documents = new MemoryDocuments();
  const references = new MemoryReferences();
  const media = new MemoryMedia();
  const profiles = new MemoryProfiles();
  const encryptor = {
    encrypt(value: string): string {
      return `enc:${value}`;
    },
    decrypt(value: string): string {
      return value.replace(/^enc:/, '');
    },
  };
  const userId = '00000000-0000-4000-8000-000000000301';
  const mediaId = '00000000-0000-4000-8000-000000000302';

  beforeEach(async () => {
    cases.rows = [];
    documents.rows = [];
    references.rows = [];
    media.rows.clear();
    profiles.rows.clear();
    await media.insert({
      id: mediaId,
      ownerUserId: userId,
      kind: MediaKind.Image,
      mimeType: 'image/png',
      sizeBytes: 100,
      storageKey: 'key',
      url: 'https://res.cloudinary.com/x/image.png',
      width: 1,
      height: 1,
      durationSeconds: null,
      createdAt: clock.now(),
    });
  });

  it('deposits documents, references, submits and exposes status without media urls', async () => {
    const deposit = new DepositDocumentUseCase(cases, documents, media, encryptor, clock, uuids);
    const doc = await deposit.execute({
      userId,
      documentType: VerificationDocumentType.IdentityCard,
      mediaId,
      side: 'FRONT',
    });
    expect(doc.status).toBe(VerificationDocumentStatus.Pending);
    expect(JSON.stringify(doc)).not.toContain('cloudinary');

    const listed = await new ListMyDocumentsUseCase(documents).execute(userId);
    expect(listed.items).toHaveLength(1);

    const addRef = new AddReferenceUseCase(cases, references, policy, clock, uuids);
    await addRef.execute({
      userId,
      contactName: 'Awa Diop',
      contactPhone: '+221771112233',
      yearsWorked: 2,
    });

    await expect(
      new SubmitVerificationUseCase(
        cases,
        documents,
        references,
        profiles,
        policy,
        clock,
        uuids,
      ).execute({ userId, role: UserRole.Employer }),
    ).rejects.toMatchObject({ code: 'VERIFICATION_CASE_LOCKED' });

    const submitted = await new SubmitVerificationUseCase(
      cases,
      documents,
      references,
      profiles,
      policy,
      clock,
      uuids,
    ).execute({ userId, role: UserRole.Employee });
    expect(submitted.status).toBe(VerificationStatus.Pending);
    expect(submitted.documentsCount).toBe(1);
    expect(submitted.referencesCount).toBe(1);

    const status = await new GetMyVerificationStatusUseCase(
      cases,
      documents,
      references,
      profiles,
    ).execute({ userId, role: UserRole.Employee });
    expect(status.documents.total).toBe(1);
    expect(status.references?.total).toBe(1);

    await expect(
      new DeleteDocumentUseCase(documents).execute({ userId, documentId: doc.id }),
    ).resolves.toEqual({ id: doc.id, deleted: true });
  });
});
