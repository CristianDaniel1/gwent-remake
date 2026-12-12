import { MatchDetailSchema } from '@gwent/shared';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api/http';
import { REPLAY_QUERY_KEYS } from '../constants/query-keys';

/**
 * Fetches a saved match with everything needed to replay it.
 *
 * @param id - Match id, or null to skip the request.
 * @returns The match query.
 */
export const useMatchDetail = (id: string | null) =>
  useQuery({
    queryKey: REPLAY_QUERY_KEYS.match(id ?? 'none'),
    enabled: !!id,
    staleTime: Infinity,
    queryFn: ({ signal }) => apiRequest(`/matches/${id}`, { schema: MatchDetailSchema, signal }),
  });
