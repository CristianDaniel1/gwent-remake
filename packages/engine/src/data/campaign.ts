import { buildCampaign, type CampaignOpponent } from '../campaign/campaign';
import rawCampaign from './campaign.json';

/** Campaign opponents, from the first to the last. */
export const CAMPAIGN_OPPONENTS: readonly CampaignOpponent[] = buildCampaign(rawCampaign);

/** Finds a campaign opponent by id. */
export function findCampaignOpponent(id: string): CampaignOpponent | undefined {
  return CAMPAIGN_OPPONENTS.find((opponent) => opponent.id === id);
}
