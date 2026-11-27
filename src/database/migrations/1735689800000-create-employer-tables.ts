import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateEmployerTables1735689800000 implements MigrationInterface {
  name = 'CreateEmployerTables1735689800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE employer_profiles (
        id uuid PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        address_line varchar(255),
        city varchar(120) NOT NULL,
        district varchar(120),
        region varchar(120),
        preferred_languages varchar(64),
        notes text,
        household_size integer,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL,
        CONSTRAINT uq_employer_profiles_user_id UNIQUE (user_id)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE employer_favorites (
        id uuid PRIMARY KEY,
        employer_user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        employee_user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        created_at timestamptz NOT NULL,
        CONSTRAINT uq_employer_favorites_pair UNIQUE (employer_user_id, employee_user_id)
      )
    `);
    await queryRunner.query(
      'CREATE INDEX idx_employer_favorites_employer ON employer_favorites (employer_user_id, created_at DESC)',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS employer_favorites');
    await queryRunner.query('DROP TABLE IF EXISTS employer_profiles');
  }
}
