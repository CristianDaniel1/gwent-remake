import { createHash, randomBytes } from 'node:crypto';
import { SESSION_TOKEN_BYTES } from '../constants/auth.constants';

/**
 * Hashes a session token for storage, so a database leak gives no usable token.
 *
 * @param token - Token from the cookie.
 * @returns The SHA-256 of the token, in hexadecimal.
 */
export const hashSessionToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');

/**
 * Creates a random session token.
 *
 * @returns The token for the cookie and the hash to store.
 */
export const createSessionToken = (): { token: string; tokenHash: string } => {
  const token = randomBytes(SESSION_TOKEN_BYTES).toString('base64url');
  return { token, tokenHash: hashSessionToken(token) };
};
