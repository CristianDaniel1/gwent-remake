import type { MatchFacts, RoundResult } from '@gwent/engine';
import type { Prisma } from '../../../generated/prisma/client';
import type { DAILY_RANKING_SELECT } from '../constants/daily.constants';

/** Tells the current moment (injectable so tests choose the day). */
export interface DailyClock {
  now(): Date;
}

/** A won daily challenge ready to be saved. */
export interface NewDailyEntry {
  profileId: string;
  date: string;
  score: number;
  rounds: RoundResult[];
  actions: unknown[];
  /** What the match says about the profile (achievements and statistics). */
  facts: MatchFacts;
}

/** Row read for each line of the ranking. */
export type DailyRankingRow = Prisma.DailyEntryGetPayload<{ select: typeof DAILY_RANKING_SELECT }>;
