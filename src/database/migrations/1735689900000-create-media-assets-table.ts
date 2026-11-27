import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class CreateMediaAssetsTable1735689900000 implements MigrationInterface {
  name = 'CreateMediaAssetsTable1735689900000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE media_assets (
        id uuid PRIMARY KEY,
        owner_user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        kind varchar(16) NOT NULL,
        mime_type varchar(120) NOT NULL,
        size_bytes integer NOT NULL,
        storage_key varchar(512) NOT NULL,
        url varchar(2048) NOT NULL,
        width integer,
        height integer,
        duration_seconds integer,
        created_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query(
      'CREATE INDEX idx_media_assets_owner ON media_assets (owner_user_id, created_at DESC)',
    );
    await queryRunner.query(
      'CREATE UNIQUE INDEX uq_media_assets_storage_key ON media_assets (storage_key)',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS media_assets');
  }
}
