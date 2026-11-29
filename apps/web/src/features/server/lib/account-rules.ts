import { PASSWORD_MIN_LENGTH, UsernameSchema } from '@gwent/shared';
import type { AccountRule } from '../interfaces/account';

/**
 * Checks the typed username and password against the rules of a new account.
 *
 * @param username - Typed username.
 * @param password - Typed password.
 * @returns Each rule with whether it is met.
 */
export const accountRules = (username: string, password: string): AccountRule[] => [
  { key: 'username', isMet: UsernameSchema.safeParse(username).success },
  { key: 'password', isMet: password.length >= PASSWORD_MIN_LENGTH },
];
