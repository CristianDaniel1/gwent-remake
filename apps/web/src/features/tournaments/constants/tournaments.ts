/** Refresh interval of a tournament page while it is open or running, in milliseconds. */
export const TOURNAMENT_REFRESH_MS = 3000;

/** Query keys of the tournament data. */
export const TOURNAMENT_QUERY_KEYS = {
  tournament: (code: string) => ['tournaments', code] as const,
  mine: (profileId: string) => ['tournaments', 'mine', profileId] as const,
};

/** Classes of the tournament text fields. */
export const TOURNAMENT_INPUT =
  'bg-ink-soft border-gold/40 rounded border px-[0.6cqw] py-[0.3cqw] text-[1.1cqw]';
