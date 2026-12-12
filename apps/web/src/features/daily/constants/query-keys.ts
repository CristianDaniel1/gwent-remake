/** Query keys of the daily challenge data. */
export const DAILY_QUERY_KEYS = {
  /** The ranking marks the viewer's entry, so it is kept per account ('none' when signed out). */
  leaderboard: (date: string, profileId: string) =>
    ['daily', 'leaderboard', date, profileId] as const,
};
