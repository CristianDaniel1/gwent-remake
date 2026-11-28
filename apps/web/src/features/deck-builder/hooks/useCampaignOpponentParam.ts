import { findCampaignOpponent } from '@gwent/engine';
import { useSearchParams } from 'react-router';
import { CAMPAIGN_DECK_PARAM } from '@/shared/constants/routes';

/**
 * Reads the campaign opponent the deck builder was opened for.
 *
 * @returns The opponent id, or undefined when the deck builder was opened for a free match.
 */
export const useCampaignOpponentParam = () => {
  const [params] = useSearchParams();
  return findCampaignOpponent(params.get(CAMPAIGN_DECK_PARAM) ?? '')?.id;
};
