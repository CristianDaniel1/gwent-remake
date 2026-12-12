import { AchievementListSchema, PlayerStatsSchema } from '@gwent/shared';
import { useProfileQuery } from '@/features/account';

/**
 * Fetches every achievement with the signed-in account's progress.
 *
 * @returns The achievements query (disabled without an account).
 */
export const useAchievements = () =>
  useProfileQuery({ resource: 'achievements', schema: AchievementListSchema });

/**
 * Fetches the statistics of the signed-in account's latest matches.
 *
 * @returns The statistics query (disabled without an account).
 */
export const usePlayerStats = () =>
  useProfileQuery({ resource: 'stats', schema: PlayerStatsSchema });
