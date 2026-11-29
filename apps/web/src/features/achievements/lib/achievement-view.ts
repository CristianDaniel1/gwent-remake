import { findAchievement } from '@gwent/engine';
import type { AchievementStatus } from '@gwent/shared';
import { ACHIEVEMENT_GROUPS } from '../data/achievements';
import type {
  AchievementFilter,
  AchievementShelfView,
  AchievementView,
} from '../interfaces/achievements';

/**
 * Adds the engine's faction and leader reward to an achievement from the server.
 *
 * @param status - Progress and unlock date from the server.
 * @returns The achievement as the page shows it.
 */
export const toAchievementView = (status: AchievementStatus): AchievementView => {
  const def = findAchievement(status.id);
  return {
    ...status,
    ...(def?.faction && { faction: def.faction }),
    ...(def?.reward !== undefined && { reward: def.reward }),
  };
};

/**
 * Counts the unlocked achievements.
 *
 * @param achievements - Every achievement.
 * @returns How many are unlocked and how many there are.
 */
export const unlockedCount = (achievements: readonly AchievementStatus[]) => ({
  unlocked: achievements.filter((achievement) => !!achievement.unlockedAt).length,
  total: achievements.length,
});

/**
 * Share of wins, in whole percent.
 *
 * @param wins - Matches won.
 * @param played - Matches played.
 * @returns The win rate (0 without matches).
 */
export const winRate = (wins: number, played: number) =>
  played ? Math.round((wins / played) * 100) : 0;

/**
 * Tells whether an achievement passes a filter of the list.
 *
 * @param achievement - Achievement to check.
 * @param filter - Chosen filter.
 * @returns Whether the list shows it.
 */
export const matchesFilter = (achievement: AchievementStatus, filter: AchievementFilter) => {
  if (filter === 'all') return true;
  return filter === 'unlocked' ? !!achievement.unlockedAt : !achievement.unlockedAt;
};

/**
 * Splits the achievements into the general group and one group per faction, skipping empty groups.
 *
 * @param achievements - Achievements to show, in order.
 * @returns The groups in the order of the list.
 */
export const achievementShelves = (
  achievements: readonly AchievementView[],
): AchievementShelfView[] =>
  ACHIEVEMENT_GROUPS.map((group) => ({
    group,
    achievements: achievements.filter(
      (achievement) => (achievement.faction ?? 'general') === group,
    ),
  })).filter((shelf) => !!shelf.achievements.length);
