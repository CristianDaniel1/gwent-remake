import type { Prisma } from '../../../generated/prisma/client';
import type { DAILY_REPLAY_SELECT, MATCH_REPLAY_SELECT } from '../constants/achievements.constants';

/** Old match whose facts are rebuilt by replaying it. */
export type MatchReplayRow = Prisma.MatchGetPayload<{ select: typeof MATCH_REPLAY_SELECT }>;

/** Old daily challenge whose facts are rebuilt by replaying it. */
export type DailyReplayRow = Prisma.DailyEntryGetPayload<{ select: typeof DAILY_REPLAY_SELECT }>;

/** Achievement to unlock, with the leader it gives. */
export interface AchievementUnlock {
  id: string;
  reward?: number;
}
