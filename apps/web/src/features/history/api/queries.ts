import { MatchSummarySchema } from '@gwent/shared';
import { z } from 'zod';
import { useProfileQuery } from '@/features/account';

/**
 * Fetches the account's match history.
 *
 * @returns The history query (disabled without an account).
 */
export const useMatchHistory = () =>
  useProfileQuery({ resource: 'matches', schema: z.array(MatchSummarySchema) });
