import { execSync } from 'node:child_process';
import { defineConfig, devices } from '@playwright/test';
import { storedSettings } from './e2e/helpers/storage';
import { testDatabaseUrl } from './scripts/local-env';

const WEB_PORT = 5180;
const WEB_URL = `http://localhost:${WEB_PORT}`;
/** Not the port of `pnpm dev:server`, so the suite never talks to the development database. */
const API_PORT = 3100;
const API_URL = `http://localhost:${API_PORT}`;
const QUICK_MATCH_SPEC = '**/quick-match.spec.ts';
/** Test-only database (the same one the API e2e tests use), from apps/server/.env. */
const TEST_DATABASE_URL = testDatabaseUrl();

/** Is the docker-compose Postgres up? Without it, the suite runs without the server. */
function postgresUp(): boolean {
  try {
    return (
      execSync('docker inspect -f "{{.State.Health.Status}}" gwent-postgres', {
        stdio: ['ignore', 'pipe', 'ignore'],
      })
        .toString()
        .trim() === 'healthy'
    );
  } catch {
    return false;
  }
}

const withServer = TEST_DATABASE_URL !== null && postgresUp();
if (process.env.CI && !withServer) {
  throw new Error('Postgres is required in CI: the @server tests cannot be skipped');
}
// Read by e2e/helpers/page-errors.ts (the config also loads in each worker): without the server, the app's
// requests to /api fail on purpose, and those console errors are expected.
if (!withServer) process.env.E2E_NO_SERVER = '1';

const DESKTOP_CHROME = {
  ...devices['Desktop Chrome'],
  viewport: { width: 1600, height: 900 },
};

export default defineConfig({
  testDir: './e2e/specs',
  // The @slow tests get more time in e2e/fixtures/test.ts
  timeout: 90_000,
  // Heavy parallel suite (several browsers + the API): pages take longer to load
  expect: { timeout: 10_000 },
  fullyParallel: true,
  // Whole matches keep the CPU busy: with more browsers the pages stall and the tests time out
  workers: process.env.CI ? '50%' : '33%',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Without the API and the database, the tests tagged @server cannot run
  ...(withServer ? {} : { grepInvert: /@server/ }),
  // list in the terminal; html report (pnpm e2e:report) and traces of failures in test-results/
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: WEB_URL,
    // Sound off: the first click of each browser would download and decode every sound effect
    storageState: {
      cookies: [],
      origins: [{ origin: WEB_URL, localStorage: [storedSettings({})] }],
    },
    actionTimeout: 15_000,
    locale: 'pt-BR',
    // Reduced motion: the app skips the pauses that only show a move, so whole matches stay fast.
    // e2e/specs/animations.spec.ts turns them back on to check them.
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', testIgnore: QUICK_MATCH_SPEC, use: DESKTOP_CHROME },
    // One worker: every quick match test shares the queue of the server
    { name: 'quick-match', testMatch: QUICK_MATCH_SPEC, workers: 1, use: DESKTOP_CHROME },
    { name: 'mobile-safari', grep: /@mobile/, use: devices['iPhone 15'] },
  ],
  webServer: [
    {
      // The production build: the dev server sends hundreds of modules to each new browser
      command: `pnpm --filter @gwent/web exec vite build && pnpm --filter @gwent/web preview --port ${WEB_PORT} --strictPort`,
      url: WEB_URL,
      reuseExistingServer: false,
      timeout: 120_000,
      env: { API_URL },
    },
    ...(withServer
      ? [
          {
            // Test database first (gwent_test + migrations), then build and start the API
            command:
              'pnpm exec tsx scripts/prepare-test-db.ts && pnpm --filter @gwent/server build && node apps/server/dist/main.js',
            url: `${API_URL}/api/health`,
            reuseExistingServer: false,
            timeout: 120_000,
            // Server warnings (e.g. rejected move) show up in the Playwright output
            stdout: 'pipe' as const,
            env: {
              DATABASE_URL: TEST_DATABASE_URL ?? '',
              PORT: String(API_PORT),
              WEB_ORIGIN: WEB_URL,
              AUTH_RATE_LIMIT: '1000',
            },
          },
        ]
      : []),
  ],
});
