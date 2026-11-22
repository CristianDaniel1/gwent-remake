/** Latest matches the achievements and the statistics count. */
export const STATS_MATCH_LIMIT = 500;

/** Old matches without facts replayed per request (the rest wait for the next request). */
export const FACTS_BACKFILL_LIMIT = 200;

/** Cards listed by the statistics as the most played. */
export const TOP_CARDS_LIMIT = 10;

/** Columns read to rebuild the facts of an old match. */
export const MATCH_REPLAY_SELECT = {
  id: true,
  seed: true,
  side: true,
  mode: true,
  decks: true,
  mutators: true,
  actions: true,
} as const;

/** Columns read to rebuild the facts of an old daily challenge. */
export const DAILY_REPLAY_SELECT = { id: true, date: true, actions: true } as const;
