import type { DailyEntry } from '@gwent/shared';
import type { DailyRankingRow } from '../interfaces/daily.interfaces';

/**
 * Converts a ranking row into the API format.
 *
 * @param row - Ranking row.
 * @param rank - Position in the ranking, starting at 1.
 * @param profileId - Profile that asked for the ranking, if any.
 * @returns The ranking entry.
 */
export const toDailyEntry = (
  row: DailyRankingRow,
  rank: number,
  profileId: string | undefined,
): DailyEntry => ({
  rank,
  name: row.profile.name,
  score: row.score,
  isYou: row.profileId === profileId,
});
