import type { Faction } from '@gwent/engine';
import type { AchievementStatus } from '@gwent/shared';

/** Tab of the achievements page. */
export type ProgressTab = 'achievements' | 'stats';

/** Which achievements the list shows. */
export type AchievementFilter = 'all' | 'unlocked' | 'locked';

/** Group of the achievement list: the general ones or the ones of a faction. */
export type AchievementGroup = Faction | 'general';

/** An achievement as the page shows it: server progress plus the engine's faction and leader. */
export interface AchievementView extends AchievementStatus {
  faction?: Faction;
  /** Leader card the achievement gives. */
  reward?: number;
}

/** Achievements of one group of the list. */
export interface AchievementShelfView {
  group: AchievementGroup;
  achievements: AchievementView[];
}
