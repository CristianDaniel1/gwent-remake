import { CAMPAIGN_DECK_PARAM } from '@/shared/constants/routes';

/**
 * Builds the address of the deck builder opened for a campaign opponent.
 *
 * @param opponentId - Campaign opponent id.
 * @returns The deck builder address.
 */
export const campaignDeckPath = (opponentId: string) =>
  `/deck-builder?${new URLSearchParams({ [CAMPAIGN_DECK_PARAM]: opponentId }).toString()}`;
