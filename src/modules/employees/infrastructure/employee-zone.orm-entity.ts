import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'employee_zones' })
export class EmployeeZoneOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'profile_id', type: 'uuid' })
  profileId!: string;

  @Column({ name: 'zone_code', type: 'varchar', length: 64 })
  zoneCode!: string;
}
