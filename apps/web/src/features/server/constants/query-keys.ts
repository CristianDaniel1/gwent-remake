/** Query keys of the server data. */
export const SERVER_QUERY_KEYS = {
  health: ['server', 'health'] as const,
  session: ['server', 'session'] as const,
  decks: (profileId: string) => ['server', 'decks', profileId] as const,
  matches: (profileId: string) => ['server', 'matches', profileId] as const,
  match: (id: string) => ['server', 'match', id] as const,
  collection: (profileId: string) => ['server', 'collection', profileId] as const,
  daily: (date: string, profileId: string) => ['server', 'daily', date, profileId] as const,
};
