import { MatchSummarySchema, type CreateMatch } from '@gwent/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ACCOUNT_QUERY_KEYS, useAccountRequest } from '@/features/account';

/**
 * Sends a finished match to the server history; the history, collection, achievements and
 * statistics of the account change with it, so all its data is refreshed.
 *
 * @returns The record mutation.
 */
export const useRecordMatch = () => {
  const client = useQueryClient();
  const { profileId, request, profilePath } = useAccountRequest();
  return useMutation({
    mutationFn: (match: CreateMatch) =>
      request(profilePath('matches'), { method: 'POST', body: match, schema: MatchSummarySchema }),
    onSuccess: () => {
      if (profileId)
        void client.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEYS.profile(profileId) });
    },
  });
};
