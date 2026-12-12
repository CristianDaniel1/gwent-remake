import { CampaignProgressSchema } from '@gwent/shared';
import { useProfileQuery } from '@/features/account';

/**
 * Fetches which campaign opponents the signed-in account beat.
 *
 * @returns The campaign progress query (disabled without an account).
 */
export const useCampaignProgress = () =>
  useProfileQuery({ resource: 'campaign', schema: CampaignProgressSchema });
