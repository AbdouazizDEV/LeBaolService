import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'employee_skills' })
export class EmployeeSkillOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'profile_id', type: 'uuid' })
  profileId!: string;

  @Column({ name: 'skill_code', type: 'varchar', length: 64 })
  skillCode!: string;
}
