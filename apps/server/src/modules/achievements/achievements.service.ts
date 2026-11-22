import { Injectable, Logger } from '@nestjs/common';
import {
  achievementProgress,
  findAchievement,
  matchFacts,
  MatchFactsSchema,
  replayMatch,
  type GameAction,
  type MatchFacts,
} from '@gwent/engine';
import {
  CreateMatchSchema,
  dailyChallenge,
  SubmitDailySchema,
  type AchievementStatus,
  type PlayerStats,
} from '@gwent/shared';
import { describeError } from '../../common/helpers/describe-error';
import { AchievementsRepository } from './achievements.repository';
import { FACTS_BACKFILL_LIMIT, STATS_MATCH_LIMIT } from './constants/achievements.constants';
import { toAchievementStatus } from './helpers/achievement.mappers';
import { toPlayerStats } from './helpers/player-stats';
import type {
  AchievementUnlock,
  DailyReplayRow,
  MatchReplayRow,
} from './interfaces/achievements.interfaces';

const toUnlock = (id: string): AchievementUnlock => {
  const reward = findAchievement(id)?.reward;
  return reward === undefined ? { id } : { id, reward };
};

const replayMatchRow = (row: MatchReplayRow): MatchFacts => {
  const match = CreateMatchSchema.parse({
    seed: Number(row.seed),
    decks: row.decks,
    mutators: row.mutators,
    actions: row.actions,
  });
  const update = replayMatch(match, match.actions as GameAction[]);
  return matchFacts(update, row.side, row.mode);
};

const replayDailyRow = (row: DailyReplayRow): MatchFacts => {
  const { actions } = SubmitDailySchema.parse({ actions: row.actions });
  const update = replayMatch(dailyChallenge(row.date), actions as GameAction[]);
  return matchFacts(update, 'p1', 'daily');
};

/** Achievements and statistics of each account, measured over the facts of its matches. */
@Injectable()
export class AchievementsService {
  private readonly logger = new Logger(AchievementsService.name);

  constructor(private readonly achievements: AchievementsRepository) {}

  /**
   * Unlocks every achievement the account reached and gives their leaders. Matches recorded
   * before achievements existed are replayed first, so they count too.
   *
   * @param profileId - Account id.
   * @returns The ids unlocked by this call (empty when nothing new was reached).
   */
  async unlockNew(profileId: string): Promise<string[]> {
    const { unlockedNow } = await this.measure(profileId);
    return unlockedNow;
  }

  /**
   * Lists every achievement with the account's progress, unlocking the ones it reached.
   *
   * @param profileId - Account id.
   * @returns Each achievement, in the engine order, with progress and unlock date.
   */
  async list(profileId: string): Promise<AchievementStatus[]> {
    const measured = await this.measure(profileId);
    const rows = measured.unlockedNow.length
      ? await this.achievements.listUnlocked(profileId)
      : measured.unlockedBefore;
    const unlockedAt = new Map(rows.map((row) => [row.id, row.unlockedAt]));
    return measured.progress.map((achievement) =>
      toAchievementStatus(achievement, unlockedAt.get(achievement.id)),
    );
  }

  /**
   * Sums up the latest matches of an account.
   *
   * @param profileId - Account id.
   * @returns Results, results by faction, the most played cards and the averages.
   */
  async stats(profileId: string): Promise<PlayerStats> {
    await this.backfill(profileId);
    const matches = await this.listFacts(profileId);
    return toPlayerStats(matches);
  }

  /** Measures every achievement and unlocks (with their leaders) the ones reached just now. */
  private async measure(profileId: string) {
    await this.backfill(profileId);
    const matches = await this.listFacts(profileId);
    const unlockedBefore = await this.achievements.listUnlocked(profileId);
    const unlocked = new Set(unlockedBefore.map((row) => row.id));
    const progress = achievementProgress(matches);
    const reached = progress.filter(
      (achievement) => achievement.unlocked && !unlocked.has(achievement.id),
    );
    const unlockedNow = reached.length
      ? await this.achievements.unlock(
          profileId,
          reached.map((achievement) => toUnlock(achievement.id)),
        )
      : [];
    return { progress, unlockedBefore, unlockedNow };
  }

  private async listFacts(profileId: string): Promise<MatchFacts[]> {
    const stored = await this.achievements.listFacts(profileId, STATS_MATCH_LIMIT);
    return stored.flatMap((facts) => {
      const parsed = MatchFactsSchema.safeParse(facts);
      return parsed.success ? [parsed.data] : [];
    });
  }

  /**
   * Rebuilds the facts of old matches and daily challenges by replaying them. One that cannot be
   * replayed any more is logged and marked, so it is not tried again.
   */
  private async backfill(profileId: string) {
    const matches = await this.achievements.listMatchesWithoutFacts(
      profileId,
      FACTS_BACKFILL_LIMIT,
    );
    for (const row of matches) {
      try {
        await this.achievements.setMatchFacts(row.id, replayMatchRow(row));
      } catch (error) {
        this.logger.error(
          `Could not rebuild the facts of the match ${row.id}`,
          describeError(error),
        );
        await this.achievements.markMatchUnreplayable(row.id);
      }
    }
    const daily = await this.achievements.listDailyWithoutFacts(profileId, FACTS_BACKFILL_LIMIT);
    for (const row of daily) {
      try {
        await this.achievements.setDailyFacts(row.id, replayDailyRow(row));
      } catch (error) {
        this.logger.error(
          `Could not rebuild the facts of the daily ${row.id}`,
          describeError(error),
        );
        await this.achievements.markDailyUnreplayable(row.id);
      }
    }
  }
}
