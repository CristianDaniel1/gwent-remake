/** Name of the cookie that keeps the session token. */
export const SESSION_COOKIE = 'gwent_session';

/** Days a session lasts without signing in again. */
export const SESSION_DAYS = 30;

/** Length of a session in milliseconds. */
export const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000;

/** Random bytes of a session token. */
export const SESSION_TOKEN_BYTES = 32;

/** Window of the sign-in rate limit, in milliseconds. */
export const AUTH_RATE_WINDOW_MS = 60_000;

/** Injection token of the clock used for session expiry. */
export const AUTH_CLOCK = Symbol('AUTH_CLOCK');

/** Message for any failed sign-in: it never tells which part was wrong. */
export const INVALID_CREDENTIALS_MESSAGE = 'Invalid username or password';
