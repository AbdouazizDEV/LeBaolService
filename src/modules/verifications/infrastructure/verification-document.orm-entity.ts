import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'verification_documents' })
export class VerificationDocumentOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'case_id', type: 'uuid' })
  caseId!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'media_id', type: 'uuid' })
  mediaId!: string;

  @Column({ name: 'document_type', type: 'varchar', length: 32 })
  documentType!: string;

  @Column({ type: 'varchar', length: 16, nullable: true })
  side!: string | null;

  @Column({ type: 'varchar', length: 32 })
  status!: string;

  @Column({ name: 'encrypted_media_url', type: 'text' })
  encryptedMediaUrl!: string;

  @Column({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
