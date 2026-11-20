/** Entries returned by the daily ranking. */
export const DAILY_LEADERBOARD_LIMIT = 20;

/** Days before today whose challenge is still accepted (a match may end after midnight UTC). */
export const DAILY_LATE_DAYS = 1;

/** Injection token of the clock that tells the current day. */
export const DAILY_CLOCK = Symbol('DAILY_CLOCK');

/** Columns read for each line of the ranking. */
export const DAILY_RANKING_SELECT = {
  profileId: true,
  score: true,
  updatedAt: true,
  profile: { select: { name: true } },
} as const;
