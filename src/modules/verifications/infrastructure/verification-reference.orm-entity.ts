import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'verification_references' })
export class VerificationReferenceOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'case_id', type: 'uuid' })
  caseId!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'contact_name', type: 'varchar', length: 80 })
  contactName!: string;

  @Column({ name: 'contact_phone', type: 'varchar', length: 20 })
  contactPhone!: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  relationship!: string | null;

  @Column({ name: 'years_worked', type: 'integer', nullable: true })
  yearsWorked!: number | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ type: 'varchar', length: 32 })
  status!: string;

  @Column({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
