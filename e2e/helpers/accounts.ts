import { randomUUID } from 'node:crypto';

const USERNAME_MAX_LENGTH = 20;

/**
 * Builds a username no other run used (the test database keeps accounts between tests).
 *
 * @param prefix - Short word saying which test created it.
 * @returns A valid username of at most 20 characters.
 */
export const uniqueUsername = (prefix: string): string =>
  `${prefix}_${randomUUID().replaceAll('-', '')}`.slice(0, USERNAME_MAX_LENGTH);
