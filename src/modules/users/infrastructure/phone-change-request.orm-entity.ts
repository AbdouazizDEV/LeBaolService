import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'phone_change_requests' })
export class PhoneChangeRequestOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'new_phone', type: 'varchar', length: 20 })
  newPhone!: string;

  @Column({ type: 'varchar', length: 32 })
  status!: string;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt!: Date;

  @Column({ name: 'confirmed_at', type: 'timestamptz', nullable: true })
  confirmedAt!: Date | null;

  @Column({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
