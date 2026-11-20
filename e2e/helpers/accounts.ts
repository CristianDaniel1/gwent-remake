/**
 * Builds a username no other run used (the test database keeps accounts between tests).
 *
 * @param prefix - Short word saying which test created it.
 * @returns A valid username of at most 20 characters.
 */
export const uniqueUsername = (prefix: string): string =>
  `${prefix}_${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`.slice(
    0,
    20,
  );
