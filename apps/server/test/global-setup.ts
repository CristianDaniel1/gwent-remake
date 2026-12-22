import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { config } from 'dotenv';
import { Client } from 'pg';
import type { TestProject } from 'vitest/node';
import { TEST_DB } from './constants/test.constants';

declare module 'vitest' {
  export interface ProvidedContext {
    /** Test database URL, or null when Postgres is not up (e2e tests skipped). */
    testDatabaseUrl: string | null;
  }
}

const serverDir = resolve(import.meta.dirname, '..');

/** Skips the API e2e tests on a developer machine; in CI, missing Postgres is an error. */
function skipDatabaseTests(project: TestProject, cause?: unknown): void {
  if (process.env.CI) {
    throw new Error('Postgres is required in CI: the API e2e tests cannot be skipped', { cause });
  }
  console.warn('\n⚠ Postgres unavailable: API e2e tests skipped (run `docker compose up -d`).\n');
  project.provide('testDatabaseUrl', null);
}

/**
 * Prepares a test-only database (gwent_test) on the same Postgres as docker-compose:
 * creates it if needed and applies the migrations. The e2e tests never touch the development database.
 */
export default async function setup(project: TestProject) {
  config({ path: resolve(serverDir, '.env'), quiet: true });
  const base = process.env.DATABASE_URL;
  if (!base) return skipDatabaseTests(project);

  const testUrl = new URL(base);
  testUrl.pathname = `/${TEST_DB}`;

  const admin = new Client({ connectionString: base, connectionTimeoutMillis: 3000 });
  try {
    await admin.connect();
    const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [TEST_DB]);
    if (exists.rowCount === 0) await admin.query(`CREATE DATABASE ${TEST_DB}`);
  } catch (error) {
    return skipDatabaseTests(project, error);
  } finally {
    await admin.end().catch(() => {});
  }

  execSync('npx prisma migrate deploy', {
    cwd: serverDir,
    env: { ...process.env, DATABASE_URL: testUrl.toString() },
    stdio: 'ignore',
  });
  // The workers start after this setup and inherit the variable: the application they import
  // then connects to gwent_test, never to the development database of the .env file.
  process.env.DATABASE_URL = testUrl.toString();
  project.provide('testDatabaseUrl', testUrl.toString());
}
