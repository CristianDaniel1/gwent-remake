import { randomUUID } from 'node:crypto';
import { expect, type Page } from '@playwright/test';
import { E2E_PASSWORD } from '../constants/e2e.constants';

const USERNAME_MAX_LENGTH = 20;

/**
 * Builds a username no other run used (the test database keeps accounts between tests).
 *
 * @param prefix - Short word saying which test created it.
 * @returns A valid username of at most 20 characters.
 */
export const uniqueUsername = (prefix: string): string =>
  `${prefix}_${randomUUID().replaceAll('-', '')}`.slice(0, USERNAME_MAX_LENGTH);

/**
 * Creates an account through the API and signs the page's browser in, for tests that only need an
 * account (account.spec.ts covers the form).
 *
 * @param page - Page of the browser that gets the session.
 * @param prefix - Short word saying which test created the account.
 * @returns The username.
 */
export const signUp = async (page: Page, prefix: string): Promise<string> => {
  const username = uniqueUsername(prefix);
  const response = await page.request.post('/api/auth/register', {
    data: { username, password: E2E_PASSWORD },
  });
  await expect(response).toBeOK();
  return username;
};
