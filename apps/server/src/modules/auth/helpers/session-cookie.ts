import type { CookieOptions } from 'express';
import { parseCookie } from 'cookie';
import { SESSION_COOKIE } from '../constants/auth.constants';

/**
 * Options of the session cookie: invisible to scripts, sent only to this site.
 *
 * @param secure - Send it only over HTTPS (production).
 * @param expires - When the session ends.
 * @returns The cookie options.
 */
export const sessionCookieOptions = (secure: boolean, expires?: Date): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure,
  path: '/',
  ...(expires && { expires }),
});

/**
 * Reads the session token from a raw Cookie header (WebSocket handshake).
 *
 * @param header - Cookie header, if any.
 * @returns The token, or undefined without a session cookie.
 */
export const readSessionToken = (header: string | undefined): string | undefined => {
  if (!header) return undefined;
  return parseCookie(header)[SESSION_COOKIE];
};
