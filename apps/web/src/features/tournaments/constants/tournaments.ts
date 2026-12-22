/** Refresh interval of a tournament page while it is open or running, in milliseconds. */
export const TOURNAMENT_REFRESH_MS = 3000;

/** Query keys of the tournament data. */
export const TOURNAMENT_QUERY_KEYS = {
  tournament: (code: string) => ['tournaments', code] as const,
  allMine: ['tournaments', 'mine'] as const,
  mine: (profileId: string) => ['tournaments', 'mine', profileId] as const,
};

/** Longest tournament name, in characters. */
export const TOURNAMENT_NAME_MAX_LENGTH = 40;

/** Entrance of the champion banner. */
export const CHAMPION_REVEAL_TRANSITION = { duration: 0.5, ease: 'easeOut' } as const;
