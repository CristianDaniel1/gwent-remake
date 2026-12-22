import { ProfileSchema, SessionSchema, type Login, type Profile } from '@gwent/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api/http';
import { IS_DEMO } from '@/shared/config/env';
import {
  SERVER_STATUS_REFRESH_MS,
  SERVER_STATUS_RETRIES,
  SESSION_STALE_MS,
} from '../constants/account';
import { ACCOUNT_QUERY_KEYS } from '../constants/query-keys';
import { forgetLegacyProfile, readLegacyProfileId } from '../lib/legacy-profile';
import { HealthSchema } from './schemas';

/**
 * Checks whether the server is reachable, trying again before a server that answered counts as
 * offline. The demo build has no server, so it never asks.
 *
 * @returns Whether it is online and whether the check is still running.
 */
export const useServerStatus = () => {
  const client = useQueryClient();
  const enabled = !IS_DEMO;
  const wasOnline = () =>
    client.getQueryState(ACCOUNT_QUERY_KEYS.serverStatus)?.status === 'success';
  const query = useQuery({
    queryKey: ACCOUNT_QUERY_KEYS.serverStatus,
    queryFn: ({ signal }) => apiRequest('/health', { schema: HealthSchema, signal }),
    refetchInterval: SERVER_STATUS_REFRESH_MS,
    retry: (failures) => wasOnline() && failures < SERVER_STATUS_RETRIES,
    enabled,
  });
  return { online: query.isSuccess, checking: enabled && query.isPending };
};

const readSession = async (signal: AbortSignal): Promise<Profile | null> => {
  const session = await apiRequest('/auth/session', { schema: SessionSchema, signal });
  return session.profile ?? null;
};

/**
 * Reads the signed-in account.
 *
 * @returns The session query: the profile, or null when nobody is signed in.
 */
export const useSession = () => {
  const { online } = useServerStatus();
  return useQuery({
    queryKey: ACCOUNT_QUERY_KEYS.session,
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
      client.setQueryData(ACCOUNT_QUERY_KEYS.session, profile);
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
    onSuccess: (profile) => client.setQueryData(ACCOUNT_QUERY_KEYS.session, profile),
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
      client.setQueryData(ACCOUNT_QUERY_KEYS.session, null);
      client.removeQueries({ queryKey: ACCOUNT_QUERY_KEYS.allProfiles });
    },
  });
};
