const path = require('node:path');
const fs = require('node:fs');

require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
});

const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 2,
  connectionTimeoutMillis: 5000,
});

async function migrate() {
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(100) PRIMARY KEY,
        description VARCHAR(255) NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const databaseDirectory = path.resolve(
      __dirname,
      '../src/database'
    );

    const migrationFiles = fs
      .readdirSync(databaseDirectory)
      .filter((file) => /^\d+_[a-z0-9_-]+\.sql$/i.test(file))
      .sort();

    if (migrationFiles.length === 0) {
      throw new Error('No migration files found.');
    }

    for (const file of migrationFiles) {
      const version = path.basename(file, '.sql');

      const existing = await client.query(
        'SELECT version FROM schema_migrations WHERE version = $1',
        [version]
      );

      if (existing.rowCount > 0) {
        console.log('Migration already applied:', version);
        continue;
      }

      const schemaPath = path.join(databaseDirectory, file);
      const schema = fs.readFileSync(schemaPath, 'utf8');

      console.log('\nApplying migration:', version);

      await client.query('BEGIN');

      try {
        await client.query(schema);

        await client.query(
          `INSERT INTO schema_migrations (version, description)
           VALUES ($1, $2)`,
          [version, `Database migration: ${version}`]
        );

        await client.query('COMMIT');

        console.log('Migration applied successfully:', version);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    }

    const tables = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);

    console.log('\nDatabase tables:');

    for (const row of tables.rows) {
      console.log(' -', row.table_name);
    }

    const appliedMigrations = await client.query(
      'SELECT version FROM schema_migrations ORDER BY version'
    );

    console.log('\nApplied migrations:');

    for (const row of appliedMigrations.rows) {
      console.log(' -', row.version);
    }
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error('\nMigration failed:', error.message);
  console.error('PostgreSQL error details:', {
    code: error.code,
    position: error.position,
    detail: error.detail,
    hint: error.hint,
    where: error.where,
  });
  process.exitCode = 1;
});

