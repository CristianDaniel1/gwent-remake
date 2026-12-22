// Ensures the test-only database (gwent_test) exists with the migrations applied
// (`prisma migrate deploy` creates the database when it is missing).
// Runs right before the Playwright API server starts (see playwright.config.ts): Playwright starts
// the webServer before its globalSetup, so the database has to be ready inside that command.
import { execSync } from 'node:child_process';
import { serverDir, testDatabaseUrl } from './local-env';

const url = testDatabaseUrl();
if (!url) throw new Error('DATABASE_URL not found (run pnpm db:setup)');

execSync('pnpm exec prisma migrate deploy', {
  cwd: serverDir,
  env: { ...process.env, DATABASE_URL: url },
  stdio: 'inherit',
});
