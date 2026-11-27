import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateEmployeeTables1735690000000 implements MigrationInterface {
  name = 'CreateEmployeeTables1735690000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE employee_profiles (
        id uuid PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        job_category varchar(64) NOT NULL,
        years_of_experience integer NOT NULL,
        expected_salary_amount integer NOT NULL,
        currency varchar(3) NOT NULL,
        bio text,
        preferred_languages varchar(64),
        availability_status varchar(32) NOT NULL,
        availability_schedule jsonb,
        verification_status varchar(32) NOT NULL,
        verified_badge boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL,
        CONSTRAINT uq_employee_profiles_user_id UNIQUE (user_id),
        CONSTRAINT chk_employee_profiles_years CHECK (years_of_experience >= 0),
        CONSTRAINT chk_employee_profiles_salary CHECK (expected_salary_amount > 0)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE employee_skills (
        id uuid PRIMARY KEY,
        profile_id uuid NOT NULL REFERENCES employee_profiles (id) ON DELETE CASCADE,
        skill_code varchar(64) NOT NULL,
        CONSTRAINT uq_employee_skills_profile_code UNIQUE (profile_id, skill_code)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE employee_zones (
        id uuid PRIMARY KEY,
        profile_id uuid NOT NULL REFERENCES employee_profiles (id) ON DELETE CASCADE,
        zone_code varchar(64) NOT NULL,
        CONSTRAINT uq_employee_zones_profile_code UNIQUE (profile_id, zone_code)
      )
    `);
    await queryRunner.query(
      'CREATE INDEX idx_employee_profiles_verification ON employee_profiles (verification_status)',
    );
    await queryRunner.query(
      'CREATE INDEX idx_employee_skills_profile ON employee_skills (profile_id)',
    );
    await queryRunner.query(
      'CREATE INDEX idx_employee_zones_profile ON employee_zones (profile_id)',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS employee_zones');
    await queryRunner.query('DROP TABLE IF EXISTS employee_skills');
    await queryRunner.query('DROP TABLE IF EXISTS employee_profiles');
  }
}
