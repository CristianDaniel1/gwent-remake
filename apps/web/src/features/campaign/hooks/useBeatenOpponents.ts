import { useProfile } from '@/features/account';
import { useCampaignProgress } from '../api/queries';
import { useCampaignStore } from '../store/campaign.store';

/**
 * Reads the campaign opponents the player beat: from the account when signed in, otherwise from
 * this browser.
 *
 * @returns The beaten opponent ids, and whether the account progress is still loading.
 */
export const useBeatenOpponents = () => {
  const profile = useProfile();
  const progress = useCampaignProgress();
  const local = useCampaignStore((store) => store.beaten);
  if (!profile) return { beaten: new Set(local), loading: false };
  return { beaten: new Set(progress.data?.beaten ?? []), loading: progress.isPending };
};
