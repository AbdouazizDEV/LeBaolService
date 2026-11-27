import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateUsersProfileTables1735689700000 implements MigrationInterface {
  name = 'CreateUsersProfileTables1735689700000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE users
      ADD COLUMN photo_media_id uuid,
      ADD COLUMN deleted_at timestamptz
    `);
    await queryRunner.query(`
      CREATE TABLE user_consents (
        id uuid PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        consent_type varchar(64) NOT NULL,
        granted boolean NOT NULL,
        policy_version varchar(32) NOT NULL,
        granted_at timestamptz,
        revoked_at timestamptz,
        updated_at timestamptz NOT NULL,
        CONSTRAINT uq_user_consents_user_type UNIQUE (user_id, consent_type)
      )
    `);
    await queryRunner.query('CREATE INDEX idx_user_consents_user_id ON user_consents (user_id)');
    await queryRunner.query(`
      CREATE TABLE phone_change_requests (
        id uuid PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        new_phone varchar(20) NOT NULL,
        status varchar(32) NOT NULL,
        expires_at timestamptz NOT NULL,
        confirmed_at timestamptz,
        created_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query(
      'CREATE INDEX idx_phone_change_requests_user_id ON phone_change_requests (user_id, created_at DESC)',
    );
    await queryRunner.query(`
      CREATE TABLE data_export_requests (
        id uuid PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        status varchar(32) NOT NULL,
        format varchar(16) NOT NULL,
        requested_at timestamptz NOT NULL,
        completed_at timestamptz,
        expires_at timestamptz
      )
    `);
    await queryRunner.query(
      'CREATE INDEX idx_data_export_requests_user_id ON data_export_requests (user_id, requested_at DESC)',
    );
    await queryRunner.query(`
      CREATE TABLE account_deletion_requests (
        id uuid PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        status varchar(32) NOT NULL,
        reason text,
        requested_at timestamptz NOT NULL,
        scheduled_for timestamptz NOT NULL,
        processed_at timestamptz,
        cancelled_at timestamptz
      )
    `);
    await queryRunner.query(
      'CREATE INDEX idx_account_deletion_requests_user_id ON account_deletion_requests (user_id, requested_at DESC)',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS account_deletion_requests');
    await queryRunner.query('DROP TABLE IF EXISTS data_export_requests');
    await queryRunner.query('DROP TABLE IF EXISTS phone_change_requests');
    await queryRunner.query('DROP TABLE IF EXISTS user_consents');
    await queryRunner.query(`
      ALTER TABLE users
      DROP COLUMN IF EXISTS deleted_at,
      DROP COLUMN IF EXISTS photo_media_id
    `);
  }
}
