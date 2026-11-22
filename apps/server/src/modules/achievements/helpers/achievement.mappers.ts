import type { AchievementProgress } from '@gwent/engine';
import type { AchievementStatus } from '@gwent/shared';

/**
 * Converts the progress of an achievement into the API format.
 *
 * @param achievement - Progress measured by the engine.
 * @param unlockedAt - When the account unlocked it, if it did.
 * @returns The achievement as the API returns it.
 */
export const toAchievementStatus = (
  { id, progress, goal }: AchievementProgress,
  unlockedAt?: Date,
): AchievementStatus => ({
  id,
  progress: unlockedAt ? goal : progress,
  goal,
  ...(unlockedAt && { unlockedAt: unlockedAt.toISOString() }),
});
