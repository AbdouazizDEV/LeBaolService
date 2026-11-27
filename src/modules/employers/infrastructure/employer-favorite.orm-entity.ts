import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'employer_favorites' })
export class EmployerFavoriteOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'employer_user_id', type: 'uuid' })
  employerUserId!: string;

  @Column({ name: 'employee_user_id', type: 'uuid' })
  employeeUserId!: string;

  @Column({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
