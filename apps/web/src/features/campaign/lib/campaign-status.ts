import { CAMPAIGN_OPPONENTS, isCampaignOpen } from '@gwent/engine';
import { z } from 'zod';
import type { OpponentStatus } from '../interfaces/campaign';

/**
 * Tells where an opponent stands: beaten, open to challenge or locked behind the previous one.
 *
 * @param id - Campaign opponent id.
 * @param beaten - Opponents already beaten.
 * @returns The opponent status.
 */
export const opponentStatus = (id: string, beaten: ReadonlySet<string>): OpponentStatus => {
  if (beaten.has(id)) return 'beaten';
  return isCampaignOpen(CAMPAIGN_OPPONENTS, id, beaten) ? 'open' : 'locked';
};

/**
 * Keeps only the ids of campaign opponents that exist (old browser data may have others).
 *
 * @param value - Value read from storage.
 * @returns The known opponent ids.
 */
export const sanitizeBeaten = (value: unknown): string[] => {
  const parsed = z.object({ beaten: z.array(z.string()) }).safeParse(value);
  if (!parsed.success) return [];
  return parsed.data.beaten.filter((id) =>
    CAMPAIGN_OPPONENTS.some((opponent) => opponent.id === id),
  );
};
