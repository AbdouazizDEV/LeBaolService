import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateCatalogTables1735690100000 implements MigrationInterface {
  name = 'CreateCatalogTables1735690100000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE job_categories (
        id uuid PRIMARY KEY,
        code varchar(64) NOT NULL,
        label varchar(120) NOT NULL,
        description varchar(500),
        sort_order integer NOT NULL DEFAULT 0,
        deleted_at timestamptz,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX uq_job_categories_code_active
        ON job_categories (code)
        WHERE deleted_at IS NULL
    `);

    await queryRunner.query(`
      CREATE TABLE skills (
        id uuid PRIMARY KEY,
        category_id uuid NOT NULL REFERENCES job_categories (id),
        code varchar(64) NOT NULL,
        label varchar(120) NOT NULL,
        deleted_at timestamptz,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX uq_skills_category_code_active
        ON skills (category_id, code)
        WHERE deleted_at IS NULL
    `);
    await queryRunner.query(
      'CREATE INDEX idx_skills_category ON skills (category_id) WHERE deleted_at IS NULL',
    );

    await queryRunner.query(`
      CREATE TABLE zones (
        id uuid PRIMARY KEY,
        parent_id uuid REFERENCES zones (id),
        code varchar(64) NOT NULL,
        label varchar(120) NOT NULL,
        deleted_at timestamptz,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX uq_zones_code_active
        ON zones (code)
        WHERE deleted_at IS NULL
    `);
    await queryRunner.query(
      'CREATE INDEX idx_zones_parent ON zones (parent_id) WHERE deleted_at IS NULL',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS zones');
    await queryRunner.query('DROP TABLE IF EXISTS skills');
    await queryRunner.query('DROP TABLE IF EXISTS job_categories');
  }
}
