import type { Faction } from '@gwent/engine';
import type { AchievementStatus } from '@gwent/shared';

/** Tab of the achievements page. */
export type ProgressTab = 'achievements' | 'stats';

/** An achievement as the page shows it: server progress plus the engine's faction and leader. */
export interface AchievementView extends AchievementStatus {
  faction?: Faction;
  /** Leader card the achievement gives. */
  reward?: number;
}
