/** Storage key of the profile from before accounts (kept so a new account can claim it). */
export const LEGACY_PROFILE_KEY = 'gwent:profile';

/** How long the signed-in account is reused before asking the server again, in milliseconds. */
export const SESSION_STALE_MS = 5 * 60 * 1000;

/** How often the server is checked, in milliseconds. */
export const SERVER_STATUS_REFRESH_MS = 30_000;

/** Failed checks in a row a reachable server may have before it counts as offline. */
export const SERVER_STATUS_RETRIES = 2;
