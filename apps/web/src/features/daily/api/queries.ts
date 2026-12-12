import type { GameAction } from '@gwent/engine';
import { DailyLeaderboardSchema } from '@gwent/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ACCOUNT_QUERY_KEYS,
  useAccountRequest,
  useProfile,
  useServerStatus,
} from '@/features/account';
import { apiRequest } from '@/shared/api/http';
import { DAILY_QUERY_KEYS } from '../constants/query-keys';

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
    queryKey: DAILY_QUERY_KEYS.leaderboard(date, profile?.id ?? 'none'),
    enabled: online,
    queryFn: ({ signal }) =>
      apiRequest(`/daily/${date}/leaderboard`, { schema: DailyLeaderboardSchema, signal }),
  });
};

/**
 * Sends a won daily challenge of the signed-in player to the ranking. The first win of the day
 * gives a card and may unlock achievements, so the account's data is refreshed too.
 *
 * @param date - Challenge day (YYYY-MM-DD).
 * @returns The submit mutation.
 */
export const useSubmitDaily = (date: string) => {
  const client = useQueryClient();
  const { profileId, request } = useAccountRequest();
  return useMutation({
    mutationFn: (actions: GameAction[]) =>
      request(`/daily/${date}/entries`, {
        method: 'POST',
        body: { actions },
        schema: DailyLeaderboardSchema,
      }),
    onSuccess: (board) => {
      if (!profileId) return;
      client.setQueryData(DAILY_QUERY_KEYS.leaderboard(date, profileId), board);
      void client.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEYS.profile(profileId) });
    },
  });
};
