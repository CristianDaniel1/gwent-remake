/** Query keys of the replay data. */
export const REPLAY_QUERY_KEYS = {
  match: (id: string) => ['replay', 'match', id] as const,
};
