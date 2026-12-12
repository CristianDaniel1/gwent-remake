import {
  AchievementListSchema,
  CampaignProgressSchema,
  CollectionSchema,
  DailyLeaderboardSchema,
  DeckRecordSchema,
  MatchDetailSchema,
  MatchSummarySchema,
  PlayerStatsSchema,
  ProfileSchema,
  SessionSchema,
  type CreateMatch,
  type Login,
  type Profile,
  type SaveDeck,
} from '@gwent/shared';
import type { GameAction } from '@gwent/engine';
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest, ApiRequestError } from '@/shared/api/http';
import { SESSION_STALE_MS } from '../constants/account';
import { SERVER_QUERY_KEYS } from '../constants/query-keys';
import { forgetLegacyProfile, readLegacyProfileId } from '../lib/legacy-profile';
import { HealthSchema } from './schemas';

/**
 * Checks whether the server is reachable.
 *
 * @returns Whether it is online and whether the check is still running.
 */
export const useServerStatus = () => {
  const query = useQuery({
    queryKey: SERVER_QUERY_KEYS.health,
    queryFn: ({ signal }) => apiRequest('/health', { schema: HealthSchema, signal }),
    refetchInterval: 30_000,
  });
  return { online: query.isSuccess, checking: query.isPending };
};

const isUnauthorized = (error: unknown) => error instanceof ApiRequestError && error.status === 401;

const readSession = async (signal: AbortSignal): Promise<Profile | null> => {
  const session = await apiRequest('/auth/session', { schema: SessionSchema, signal });
  return session.profile ?? null;
};

/**
 * Runs a request that needs the session, signing the browser out when the session is over.
 *
 * @param client - Query client.
 * @param request - Request to run.
 * @returns The request result.
 */
const withSession = async <T>(client: QueryClient, request: Promise<T>): Promise<T> => {
  try {
    return await request;
  } catch (error) {
    if (isUnauthorized(error)) client.setQueryData(SERVER_QUERY_KEYS.session, null);
    throw error;
  }
};

/**
 * Reads the signed-in account.
 *
 * @returns The session query: the profile, or null when nobody is signed in.
 */
export const useSession = () => {
  const { online } = useServerStatus();
  return useQuery({
    queryKey: SERVER_QUERY_KEYS.session,
    enabled: online,
    staleTime: SESSION_STALE_MS,
    queryFn: ({ signal }) => readSession(signal),
  });
};

/**
 * Reads the server and the signed-in account together.
 *
 * @returns Whether the server is online, whether either check is still running, whether the
 * session could not be read, and the profile (null when nobody is signed in or offline).
 */
export const useAccount = () => {
  const { online, checking } = useServerStatus();
  const session = useSession();
  return {
    online,
    checking: checking || (online && session.isPending),
    failed: online && session.isError,
    profile: online ? (session.data ?? null) : null,
  };
};

/**
 * Reads the signed-in account.
 *
 * @returns The profile, or null when nobody is signed in, the server is offline or the session is
 * still being read.
 */
export const useProfile = (): Profile | null => useAccount().profile;

/**
 * Reads the account id a request needs, failing before the request when nobody is signed in.
 *
 * @param profileId - Id of the signed-in account, if any.
 * @returns The account id.
 */
const requireProfileId = (profileId: string | undefined): string => {
  if (!profileId) throw new Error('This request needs a signed-in account');
  return profileId;
};

const signedIn = (client: QueryClient, profile: Profile) => {
  client.setQueryData(SERVER_QUERY_KEYS.session, profile);
  void client.invalidateQueries({ queryKey: ['server', 'daily'] });
};

/**
 * Creates an account, keeping the decks and history of this browser's profile from before
 * accounts.
 *
 * @returns The register mutation.
 */
export const useRegister = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (credentials: Login) => {
      const claimProfileId = readLegacyProfileId();
      return apiRequest('/auth/register', {
        method: 'POST',
        body: { ...credentials, ...(claimProfileId && { claimProfileId }) },
        schema: ProfileSchema,
      });
    },
    onSuccess: (profile) => {
      forgetLegacyProfile();
      signedIn(client, profile);
    },
  });
};

/**
 * Signs in with a username and password.
 *
 * @returns The login mutation.
 */
export const useLogin = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (credentials: Login) =>
      apiRequest('/auth/login', { method: 'POST', body: credentials, schema: ProfileSchema }),
    onSuccess: (profile) => signedIn(client, profile),
  });
};

/**
 * Signs out and forgets the account's data in this browser.
 *
 * @returns The logout mutation.
 */
export const useLogout = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest('/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      client.setQueryData(SERVER_QUERY_KEYS.session, null);
      client.removeQueries({ queryKey: ['server', 'decks'] });
      client.removeQueries({ queryKey: ['server', 'matches'] });
      client.removeQueries({ queryKey: ['server', 'collection'] });
      client.removeQueries({ queryKey: ['server', 'achievements'] });
      client.removeQueries({ queryKey: ['server', 'stats'] });
      client.removeQueries({ queryKey: ['server', 'campaign'] });
      void client.invalidateQueries({ queryKey: ['server', 'daily'] });
    },
  });
};

/**
 * Fetches the decks saved on the server.
 *
 * @returns The decks query.
 */
export const useServerDecks = () => {
  const client = useQueryClient();
  const profile = useProfile();
  const profileId = profile?.id ?? '';
  return useQuery({
    queryKey: SERVER_QUERY_KEYS.decks(profileId),
    enabled: !!profile,
    queryFn: ({ signal }) =>
      withSession(
        client,
        apiRequest(`/profiles/${profileId}/decks`, { schema: z.array(DeckRecordSchema), signal }),
      ),
  });
};

/**
 * Saves a deck on the server, updating it when an id is given.
 *
 * @returns The save mutation.
 */
export const useSaveDeck = () => {
  const client = useQueryClient();
  const profileId = useProfile()?.id;
  return useMutation({
    mutationFn: ({ id, ...body }: SaveDeck & { id?: string }) => {
      const decksPath = `/profiles/${requireProfileId(profileId)}/decks`;
      return withSession(
        client,
        apiRequest(id ? `${decksPath}/${id}` : decksPath, {
          method: id ? 'PUT' : 'POST',
          body,
          schema: DeckRecordSchema,
        }),
      );
    },
    onSuccess: () =>
      client.invalidateQueries({ queryKey: SERVER_QUERY_KEYS.decks(requireProfileId(profileId)) }),
  });
};

/**
 * Deletes a deck saved on the server.
 *
 * @returns The delete mutation.
 */
export const useDeleteDeck = () => {
  const client = useQueryClient();
  const profileId = useProfile()?.id;
  return useMutation({
    mutationFn: (deckId: string) =>
      withSession(
        client,
        apiRequest(`/profiles/${requireProfileId(profileId)}/decks/${deckId}`, {
          method: 'DELETE',
        }),
      ),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: SERVER_QUERY_KEYS.decks(requireProfileId(profileId)) }),
  });
};

/**
 * Marks the collection, achievements and statistics of an account as stale after a recorded match.
 *
 * @param client - Query client.
 * @param profileId - Account id.
 */
const invalidateProgress = (client: QueryClient, profileId: string) => {
  void client.invalidateQueries({ queryKey: SERVER_QUERY_KEYS.collection(profileId) });
  void client.invalidateQueries({ queryKey: SERVER_QUERY_KEYS.achievements(profileId) });
  void client.invalidateQueries({ queryKey: SERVER_QUERY_KEYS.stats(profileId) });
  void client.invalidateQueries({ queryKey: SERVER_QUERY_KEYS.campaign(profileId) });
};

/**
 * Fetches the account's match history.
 *
 * @returns The history query.
 */
export const useMatchHistory = () => {
  const client = useQueryClient();
  const profile = useProfile();
  const profileId = profile?.id ?? '';
  return useQuery({
    queryKey: SERVER_QUERY_KEYS.matches(profileId),
    enabled: !!profile,
    queryFn: ({ signal }) =>
      withSession(
        client,
        apiRequest(`/profiles/${profileId}/matches`, {
          schema: z.array(MatchSummarySchema),
          signal,
        }),
      ),
  });
};

/**
 * Sends a finished match to the server history.
 *
 * @returns The record mutation.
 */
export const useRecordMatch = () => {
  const client = useQueryClient();
  const profileId = useProfile()?.id;
  return useMutation({
    mutationFn: (match: CreateMatch) =>
      withSession(
        client,
        apiRequest(`/profiles/${requireProfileId(profileId)}/matches`, {
          method: 'POST',
          body: match,
          schema: MatchSummarySchema,
        }),
      ),
    onSuccess: () => {
      const id = requireProfileId(profileId);
      void client.invalidateQueries({ queryKey: SERVER_QUERY_KEYS.matches(id) });
      invalidateProgress(client, id);
    },
  });
};

/**
 * Fetches the cards of the signed-in account and the next reward of each faction.
 *
 * @returns The collection query (disabled without an account).
 */
export const useCollection = () => {
  const client = useQueryClient();
  const profile = useProfile();
  const profileId = profile?.id ?? '';
  return useQuery({
    queryKey: SERVER_QUERY_KEYS.collection(profileId),
    enabled: !!profile,
    queryFn: ({ signal }) =>
      withSession(
        client,
        apiRequest(`/profiles/${profileId}/collection`, { schema: CollectionSchema, signal }),
      ),
  });
};

/**
 * Fetches a saved match with everything needed to replay it.
 *
 * @param id - Match id, or null to skip the request.
 * @returns The match query.
 */
export const useMatchDetail = (id: string | null) =>
  useQuery({
    queryKey: SERVER_QUERY_KEYS.match(id ?? 'none'),
    enabled: !!id,
    staleTime: Infinity,
    queryFn: ({ signal }) => apiRequest(`/matches/${id}`, { schema: MatchDetailSchema, signal }),
  });

/**
 * Fetches the daily challenge ranking of a day, marking the signed-in player.
 *
 * @param date - Challenge day (YYYY-MM-DD).
 * @returns The ranking query (disabled while the server is offline).
 */
export const useDailyLeaderboard = (date: string) => {
  const profile = useProfile();
  const { online } = useServerStatus();
  return useQuery({
    queryKey: SERVER_QUERY_KEYS.daily(date, profile?.id ?? 'none'),
    enabled: online,
    queryFn: ({ signal }) =>
      apiRequest(`/daily/${date}/leaderboard`, { schema: DailyLeaderboardSchema, signal }),
  });
};

/**
 * Sends a won daily challenge of the signed-in player to the ranking.
 *
 * @param date - Challenge day (YYYY-MM-DD).
 * @returns The submit mutation.
 */
export const useSubmitDaily = (date: string) => {
  const client = useQueryClient();
  const profileId = useProfile()?.id;
  return useMutation({
    mutationFn: (actions: GameAction[]) => {
      requireProfileId(profileId);
      return withSession(
        client,
        apiRequest(`/daily/${date}/entries`, {
          method: 'POST',
          body: { actions },
          schema: DailyLeaderboardSchema,
        }),
      );
    },
    onSuccess: (board) => {
      const id = requireProfileId(profileId);
      client.setQueryData(SERVER_QUERY_KEYS.daily(date, id), board);
      invalidateProgress(client, id);
    },
  });
};

/**
 * Fetches every achievement with the signed-in account's progress.
 *
 * @returns The achievements query (disabled without an account).
 */
export const useAchievements = () => {
  const client = useQueryClient();
  const profile = useProfile();
  const profileId = profile?.id ?? '';
  return useQuery({
    queryKey: SERVER_QUERY_KEYS.achievements(profileId),
    enabled: !!profile,
    queryFn: ({ signal }) =>
      withSession(
        client,
        apiRequest(`/profiles/${profileId}/achievements`, {
          schema: AchievementListSchema,
          signal,
        }),
      ),
  });
};

/**
 * Fetches the statistics of the signed-in account's latest matches.
 *
 * @returns The statistics query (disabled without an account).
 */
export const usePlayerStats = () => {
  const client = useQueryClient();
  const profile = useProfile();
  const profileId = profile?.id ?? '';
  return useQuery({
    queryKey: SERVER_QUERY_KEYS.stats(profileId),
    enabled: !!profile,
    queryFn: ({ signal }) =>
      withSession(
        client,
        apiRequest(`/profiles/${profileId}/stats`, { schema: PlayerStatsSchema, signal }),
      ),
  });
};

/**
 * Fetches which campaign opponents the signed-in account beat.
 *
 * @returns The campaign progress query (disabled without an account).
 */
export const useCampaignProgress = () => {
  const client = useQueryClient();
  const profile = useProfile();
  const profileId = profile?.id ?? '';
  return useQuery({
    queryKey: SERVER_QUERY_KEYS.campaign(profileId),
    enabled: !!profile,
    queryFn: ({ signal }) =>
      withSession(
        client,
        apiRequest('/profiles/' + profileId + '/campaign', {
          schema: CampaignProgressSchema,
          signal,
        }),
      ),
  });
};
