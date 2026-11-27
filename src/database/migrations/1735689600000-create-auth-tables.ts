import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateAuthTables1735689600000 implements MigrationInterface {
  name = 'CreateAuthTables1735689600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS pgcrypto');
    await queryRunner.query(`
      CREATE TABLE users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        role varchar(32) NOT NULL,
        status varchar(32) NOT NULL,
        phone varchar(20) NOT NULL,
        email varchar(320),
        password_hash varchar(255) NOT NULL,
        first_name varchar(80) NOT NULL,
        last_name varchar(80) NOT NULL,
        locale varchar(8) NOT NULL,
        phone_verified_at timestamptz,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL,
        CONSTRAINT uq_users_phone UNIQUE (phone),
        CONSTRAINT uq_users_email UNIQUE (email)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE sessions (
        id uuid PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        family_id uuid NOT NULL,
        refresh_token_hash varchar(128) NOT NULL,
        expires_at timestamptz NOT NULL,
        revoked_at timestamptz,
        replaced_by_session_id uuid,
        user_agent varchar(512),
        ip_address varchar(64),
        created_at timestamptz NOT NULL,
        last_used_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query('CREATE INDEX idx_sessions_user_id ON sessions (user_id)');
    await queryRunner.query('CREATE INDEX idx_sessions_family_id ON sessions (family_id)');
    await queryRunner.query(`
      ALTER TABLE sessions
      ADD CONSTRAINT fk_sessions_replaced_by
      FOREIGN KEY (replaced_by_session_id) REFERENCES sessions (id) ON DELETE SET NULL
    `);
    await queryRunner.query(`
      CREATE TABLE otp_challenges (
        id uuid PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        purpose varchar(32) NOT NULL,
        code_hash varchar(128) NOT NULL,
        expires_at timestamptz NOT NULL,
        attempts integer NOT NULL,
        consumed_at timestamptz,
        created_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query(
      'CREATE INDEX idx_otp_challenges_user_purpose ON otp_challenges (user_id, purpose, created_at DESC)',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS otp_challenges');
    await queryRunner.query('DROP TABLE IF EXISTS sessions');
    await queryRunner.query('DROP TABLE IF EXISTS users');
  }
}
