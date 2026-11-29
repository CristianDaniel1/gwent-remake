/** Refresh interval of the live matches list, in milliseconds. */
export const LIVE_ROOMS_REFRESH_MS = 5000;

/** Session storage key of the room seat token. */
export const SEAT_TOKEN_KEY = 'gwent:online-token';

/** Timeout of the room requests, in milliseconds. */
export const REQUEST_TIMEOUT_MS = 8000;

/** Timeout of a move sent to the server, in milliseconds. */
export const MOVE_TIMEOUT_MS = 10_000;

/** Timeout of the live matches request, in milliseconds. */
export const LIVE_ROOMS_TIMEOUT_MS = 5000;

/** Account id of a player who is not signed in, to tell when the connection must change. */
export const ANONYMOUS_ACCOUNT = 'anonymous';

/** Longest player name typed in the lobby, in characters. */
export const PLAYER_NAME_MAX_LENGTH = 40;
