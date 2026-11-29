import { FACTIONS } from '@gwent/engine';
import type { AchievementFilter, AchievementGroup, ProgressTab } from '../interfaces/achievements';

/** Tabs of the achievements page, in order. */
export const PROGRESS_TABS: readonly ProgressTab[] = ['achievements', 'stats'];

/** Filters of the achievement list, in order. */
export const ACHIEVEMENT_FILTERS: readonly AchievementFilter[] = ['all', 'unlocked', 'locked'];

/** Groups of the achievement list, in order: the general achievements, then each faction. */
export const ACHIEVEMENT_GROUPS: readonly AchievementGroup[] = ['general', ...FACTIONS];
