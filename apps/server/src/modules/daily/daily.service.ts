import { Inject, Injectable, UnprocessableEntityException } from '@nestjs/common';
import { matchFacts, type Faction } from '@gwent/engine';
import { dailyChallenge, dailyScore, type DailyLeaderboard, type SubmitDaily } from '@gwent/shared';
import { AchievementsService } from '../achievements/achievements.service';
import { MatchReplayer } from '../matches/match-replayer';
import { CollectionService } from '../collection/collection.service';
import { ProfilesService } from '../profiles/profiles.service';
import { DAILY_CLOCK, DAILY_LEADERBOARD_LIMIT } from './constants/daily.constants';
import { openDailyDates } from './helpers/daily-dates';
import { toDailyEntry } from './helpers/daily.mappers';
import type { DailyClock } from './interfaces/daily.interfaces';
import { DailyRepository } from './daily.repository';

/** Daily challenge: checks won challenges by replaying them and keeps the ranking of each day. */
@Injectable()
export class DailyService {
  constructor(
    private readonly entries: DailyRepository,
    private readonly profiles: ProfilesService,
    private readonly replayer: MatchReplayer,
    @Inject(DAILY_CLOCK) private readonly clock: DailyClock,
    private readonly collection: CollectionService,
    private readonly achievements: AchievementsService,
  ) {}

  /**
   * Records a won daily challenge: rebuilds the match of the day, replays the actions and keeps the
   * profile's best score. The first win of the day gives the next card of the deck's faction track.
   *
   * @param date - Challenge day (YYYY-MM-DD).
   * @param profileId - Profile that played.
   * @param input - Every action of the match.
   * @returns The ranking of the day, with the profile's entry, the card won and the achievements
   * unlocked, if any.
   * @throws NotFoundException - When the profile does not exist.
   * @throws UnprocessableEntityException - When the day is closed, the match cannot be replayed or
   * the player did not win.
   */
  async submit(
    date: string,
    profileId: string,
    { actions }: SubmitDaily,
  ): Promise<DailyLeaderboard> {
    if (!openDailyDates(this.clock.now()).includes(date)) {
      throw new UnprocessableEntityException('The challenge of this day is closed');
    }
    await this.profiles.ensureExists(profileId);
    const { seed, decks, mutators } = dailyChallenge(date);
    const outcome = this.replayer.replay({ seed, decks, mutators, actions });
    const { state, result, rounds } = outcome;
    if (result !== 'win') {
      throw new UnprocessableEntityException('Only won challenges enter the ranking');
    }
    const score = dailyScore(state);
    const facts = matchFacts(outcome, 'p1', 'daily');
    const firstWin = await this.entries.saveBest({
      profileId,
      date,
      score,
      rounds,
      actions,
      facts,
    });
    const reward = firstWin
      ? await this.rewardFirstWin(profileId, date, decks.p1.faction)
      : undefined;
    const achievements = await this.achievements.unlockNew(profileId);
    const board = await this.leaderboard(date, profileId);
    return {
      ...board,
      ...(reward !== undefined && { reward }),
      ...(!!achievements.length && { achievements }),
    };
  }

  private async rewardFirstWin(profileId: string, date: string, faction: Faction) {
    const reward = await this.collection.grantNext(profileId, faction);
    if (reward !== undefined) await this.entries.setReward(profileId, date, reward);
    return reward;
  }

  /**
   * Reads the ranking of a day.
   *
   * @param date - Challenge day (YYYY-MM-DD).
   * @param profileId - Profile that asks, to mark and find its own entry.
   * @returns The best entries and the profile's entry.
   */
  async leaderboard(date: string, profileId?: string): Promise<DailyLeaderboard> {
    const rows = await this.entries.listTop(date, DAILY_LEADERBOARD_LIMIT);
    const entries = rows.map((row, index) => toDailyEntry(row, index + 1, profileId));
    const listed = entries.find((entry) => entry.isYou);
    if (listed || !profileId) return { date, entries, you: listed };

    const own = await this.entries.findEntry(profileId, date);
    if (!own) return { date, entries };
    const ahead = await this.entries.countAhead(date, own.score, own.updatedAt);
    return { date, entries, you: toDailyEntry(own, ahead + 1, profileId) };
  }
}
