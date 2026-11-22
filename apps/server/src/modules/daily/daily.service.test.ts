import { UnprocessableEntityException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { dailyChallenge, shiftDailyDate } from '@gwent/shared';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROFILE_ID } from '../../../test/constants/test.constants';
import { findDailyMatch, type DailyMatch } from '../../../test/helpers/daily-match';
import { MatchReplayer } from '../matches/match-replayer';
import { AchievementsService } from '../achievements/achievements.service';
import { CollectionService } from '../collection/collection.service';
import { ProfilesService } from '../profiles/profiles.service';
import { DAILY_CLOCK } from './constants/daily.constants';
import { DailyRepository } from './daily.repository';
import { DailyService } from './daily.service';

const TODAY = '2026-11-19';
const REWARD_CARD = 61;
const clock = { now: () => new Date(`${TODAY}T12:00:00Z`) };
const YESTERDAY = shiftDailyDate(TODAY, -1);
const CLOSED_DAYS = [shiftDailyDate(TODAY, -2), shiftDailyDate(TODAY, 1)];
const OTHER_DAY = shiftDailyDate(TODAY, -5);

/** Time to find the daily matches the tests send (the bot plays several matches), in milliseconds. */
const DAILY_MATCHES_TIMEOUT_MS = 60_000;

const wins = new Map<string, DailyMatch>();
let loss: DailyMatch;

/**
 * Reads a won match of a day prepared before the tests.
 *
 * @param date - Challenge day.
 * @returns The won match.
 */
const winOf = (date: string): DailyMatch => {
  const match = wins.get(date);
  if (!match) throw new Error(`no prepared win for ${date}`);
  return match;
};

beforeAll(() => {
  for (const date of [TODAY, YESTERDAY, OTHER_DAY, ...CLOSED_DAYS]) {
    wins.set(date, findDailyMatch(date, 'p1'));
  }
  loss = findDailyMatch(TODAY, 'p2');
}, DAILY_MATCHES_TIMEOUT_MS);

const rankingRow = (profileId: string, name: string, score: number) => ({
  profileId,
  score,
  updatedAt: new Date(`${TODAY}T10:00:00Z`),
  profile: { name },
});

describe('DailyService', () => {
  const repository = {
    saveBest: vi.fn<DailyRepository['saveBest']>(),
    listTop: vi.fn<DailyRepository['listTop']>(),
    findEntry: vi.fn<DailyRepository['findEntry']>(),
    countAhead: vi.fn<DailyRepository['countAhead']>(),
    setReward: vi.fn<DailyRepository['setReward']>(),
  };
  const collection = { grantNext: vi.fn<CollectionService['grantNext']>() };
  const profiles = { ensureExists: vi.fn<ProfilesService['ensureExists']>() };
  const achievements = { unlockNew: vi.fn<AchievementsService['unlockNew']>() };
  let service: DailyService;

  beforeEach(async () => {
    vi.resetAllMocks();
    repository.saveBest.mockResolvedValue(true);
    collection.grantNext.mockResolvedValue(REWARD_CARD);
    repository.listTop.mockResolvedValue([]);
    repository.findEntry.mockResolvedValue(null);
    profiles.ensureExists.mockResolvedValue();
    achievements.unlockNew.mockResolvedValue([]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        DailyService,
        MatchReplayer,
        { provide: DailyRepository, useValue: repository },
        { provide: ProfilesService, useValue: profiles },
        { provide: DAILY_CLOCK, useValue: clock },
        { provide: CollectionService, useValue: collection },
        { provide: AchievementsService, useValue: achievements },
      ],
    }).compile();
    service = moduleRef.get(DailyService);
  });

  describe('submit', () => {
    it('saves the score of a won challenge', async () => {
      const match = winOf(TODAY);
      await service.submit(TODAY, PROFILE_ID, { actions: match.actions });
      expect(repository.saveBest).toHaveBeenCalledWith(
        expect.objectContaining({ profileId: PROFILE_ID, date: TODAY, score: match.score }),
      );
    });

    it("gives the next card of the deck's faction on the first win of the day", async () => {
      const board = await service.submit(TODAY, PROFILE_ID, { actions: winOf(TODAY).actions });
      expect(collection.grantNext).toHaveBeenCalledWith(
        PROFILE_ID,
        dailyChallenge(TODAY).decks.p1.faction,
      );
      expect(repository.setReward).toHaveBeenCalledWith(PROFILE_ID, TODAY, REWARD_CARD);
      expect(board.reward).toBe(REWARD_CARD);
    });

    it('saves the facts of the match and returns the achievements it unlocked', async () => {
      achievements.unlockNew.mockResolvedValue(['daily-win']);
      const board = await service.submit(TODAY, PROFILE_ID, { actions: winOf(TODAY).actions });
      expect(repository.saveBest).toHaveBeenCalledWith(
        expect.objectContaining({ facts: expect.objectContaining({ origin: 'daily' }) }),
      );
      expect(board.achievements).toEqual(['daily-win']);
    });

    it('gives no card for a later win of the same day', async () => {
      repository.saveBest.mockResolvedValue(false);
      const board = await service.submit(TODAY, PROFILE_ID, { actions: winOf(TODAY).actions });
      expect(collection.grantNext).not.toHaveBeenCalled();
      expect(board).not.toHaveProperty('reward');
    });

    it("accepts yesterday's challenge for a match that ended after midnight", async () => {
      const match = winOf(YESTERDAY);
      await service.submit(YESTERDAY, PROFILE_ID, { actions: match.actions });
      expect(repository.saveBest).toHaveBeenCalledOnce();
    });

    it.each(CLOSED_DAYS)('rejects the closed day %s', async (date) => {
      const match = winOf(date);
      const sending = service.submit(date, PROFILE_ID, { actions: match.actions });
      await expect(sending).rejects.toThrow('The challenge of this day is closed');
      expect(repository.saveBest).not.toHaveBeenCalled();
    });

    it('rejects a lost challenge', async () => {
      const sending = service.submit(TODAY, PROFILE_ID, { actions: loss.actions });
      await expect(sending).rejects.toThrow('Only won challenges enter the ranking');
      expect(repository.saveBest).not.toHaveBeenCalled();
    });

    it('rejects the actions of another day', async () => {
      const match = winOf(OTHER_DAY);
      const sending = service.submit(TODAY, PROFILE_ID, { actions: match.actions });
      await expect(sending).rejects.toBeInstanceOf(UnprocessableEntityException);
      expect(repository.saveBest).not.toHaveBeenCalled();
    });
  });

  describe('leaderboard', () => {
    it('ranks the entries in order and marks the asking profile', async () => {
      repository.listTop.mockResolvedValue([
        rankingRow('other', 'Ciri', 30),
        rankingRow(PROFILE_ID, 'Geralt', 12),
      ]);
      const board = await service.leaderboard(TODAY, PROFILE_ID);
      expect(board.entries).toEqual([
        { rank: 1, name: 'Ciri', score: 30, isYou: false },
        { rank: 2, name: 'Geralt', score: 12, isYou: true },
      ]);
      expect(board.you).toEqual({ rank: 2, name: 'Geralt', score: 12, isYou: true });
    });

    it('finds the rank of a profile outside the top of the list', async () => {
      repository.listTop.mockResolvedValue([rankingRow('other', 'Ciri', 30)]);
      repository.findEntry.mockResolvedValue(rankingRow(PROFILE_ID, 'Geralt', 5));
      repository.countAhead.mockResolvedValue(41);
      const board = await service.leaderboard(TODAY, PROFILE_ID);
      expect(board.you).toEqual({ rank: 42, name: 'Geralt', score: 5, isYou: true });
    });

    it('has no own entry without a profile', async () => {
      const board = await service.leaderboard(TODAY);
      expect(board).toEqual({ date: TODAY, entries: [] });
      expect(repository.findEntry).not.toHaveBeenCalled();
    });
  });
});
