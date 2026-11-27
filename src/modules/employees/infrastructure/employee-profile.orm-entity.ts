import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { AvailabilitySlot } from '../domain/employee-profile.js';

@Entity({ name: 'employee_profiles' })
export class EmployeeProfileOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'job_category', type: 'varchar', length: 64 })
  jobCategory!: string;

  @Column({ name: 'years_of_experience', type: 'integer' })
  yearsOfExperience!: number;

  @Column({ name: 'expected_salary_amount', type: 'integer' })
  expectedSalaryAmount!: number;

  @Column({ type: 'varchar', length: 3 })
  currency!: string;

  @Column({ type: 'text', nullable: true })
  bio!: string | null;

  @Column({ name: 'preferred_languages', type: 'varchar', length: 64, nullable: true })
  preferredLanguages!: string | null;

  @Column({ name: 'availability_status', type: 'varchar', length: 32 })
  availabilityStatus!: string;

  @Column({ name: 'availability_schedule', type: 'jsonb', nullable: true })
  availabilitySchedule!: AvailabilitySlot[] | null;

  @Column({ name: 'verification_status', type: 'varchar', length: 32 })
  verificationStatus!: string;

  @Column({ name: 'verified_badge', type: 'boolean' })
  verifiedBadge!: boolean;

  @Column({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
