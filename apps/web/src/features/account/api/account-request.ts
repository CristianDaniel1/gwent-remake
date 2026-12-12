import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { z } from 'zod';
import { apiRequest, ApiRequestError } from '@/shared/api/http';
import type { RequestOptions } from '@/shared/interfaces/http';
import { ACCOUNT_QUERY_KEYS } from '../constants/query-keys';
import { useProfile } from './account';

const isUnauthorized = (error: unknown) => error instanceof ApiRequestError && error.status === 401;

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
    if (isUnauthorized(error)) client.setQueryData(ACCOUNT_QUERY_KEYS.session, null);
    throw error;
  }
};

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

/**
 * Gives the requests of the signed-in account: they fail early without an account and sign the
 * browser out when the server says the session is over.
 *
 * @returns The account id (undefined without an account), a request runner and the API path of
 * one of the account's resources.
 */
export const useAccountRequest = () => {
  const client = useQueryClient();
  const profileId = useProfile()?.id;

  const request = <T = void>(path: string, options?: RequestOptions<T>): Promise<T> => {
    requireProfileId(profileId);
    return withSession(client, apiRequest(path, options));
  };
  const profilePath = (resource: string) => `/profiles/${requireProfileId(profileId)}/${resource}`;
  const resourceKey = (resource: string) =>
    ACCOUNT_QUERY_KEYS.resource(requireProfileId(profileId), resource);

  return { profileId, request, profilePath, resourceKey };
};

interface ProfileQueryOptions<T> {
  /** Path after `/profiles/:id/`, also used in the query key. */
  resource: string;
  schema: z.ZodType<T>;
}

/**
 * Fetches one resource of the signed-in account (`/profiles/:id/<resource>`).
 *
 * @param options - Resource path and response schema.
 * @returns The query, disabled without an account.
 */
export const useProfileQuery = <T>({ resource, schema }: ProfileQueryOptions<T>) => {
  const { profileId, request, profilePath } = useAccountRequest();
  return useQuery({
    queryKey: ACCOUNT_QUERY_KEYS.resource(profileId ?? '', resource),
    enabled: !!profileId,
    queryFn: ({ signal }) => request(profilePath(resource), { schema, signal }),
  });
};
