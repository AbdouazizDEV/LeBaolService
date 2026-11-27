import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateVerificationTables1735690200000 implements MigrationInterface {
  name = 'CreateVerificationTables1735690200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE verification_cases (
        id uuid PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        status varchar(32) NOT NULL,
        rejection_reason text,
        changes_requested_note text,
        submitted_at timestamptz,
        reviewed_at timestamptz,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL,
        CONSTRAINT uq_verification_cases_user_id UNIQUE (user_id)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE verification_documents (
        id uuid PRIMARY KEY,
        case_id uuid NOT NULL REFERENCES verification_cases (id) ON DELETE CASCADE,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        media_id uuid NOT NULL REFERENCES media_assets (id),
        document_type varchar(32) NOT NULL,
        side varchar(16),
        status varchar(32) NOT NULL,
        encrypted_media_url text NOT NULL,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query(`
      CREATE TABLE verification_references (
        id uuid PRIMARY KEY,
        case_id uuid NOT NULL REFERENCES verification_cases (id) ON DELETE CASCADE,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        contact_name varchar(80) NOT NULL,
        contact_phone varchar(20) NOT NULL,
        relationship varchar(120),
        years_worked integer,
        notes text,
        status varchar(32) NOT NULL,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query(
      'CREATE INDEX idx_verification_documents_user ON verification_documents (user_id, created_at DESC)',
    );
    await queryRunner.query(
      'CREATE INDEX idx_verification_references_user ON verification_references (user_id, created_at DESC)',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS verification_references');
    await queryRunner.query('DROP TABLE IF EXISTS verification_documents');
    await queryRunner.query('DROP TABLE IF EXISTS verification_cases');
  }
}
