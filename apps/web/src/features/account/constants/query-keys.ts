/**
 * Query keys of the server status, the session and the data of the signed-in account. Every
 * feature keeps its account data under `profile(id)`, so signing out drops all of it at once.
 */
export const ACCOUNT_QUERY_KEYS = {
  serverStatus: ['server-status'] as const,
  session: ['session'] as const,
  allProfiles: ['account'] as const,
  profile: (profileId: string) => ['account', profileId] as const,
  resource: (profileId: string, resource: string) => ['account', profileId, resource] as const,
};
