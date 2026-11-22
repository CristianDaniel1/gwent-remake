import { Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { VETERAN_WINS, type MatchFacts } from '@gwent/engine';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PROFILE_ID, TEST_DECKS } from '../../../test/constants/test.constants';
import { playBotMatch } from '../../../test/helpers/bot-match';
import { AchievementsRepository } from './achievements.repository';
import { AchievementsService } from './achievements.service';
import type { Prisma } from '../../generated/prisma/client';
import type { MatchReplayRow } from './interfaces/achievements.interfaces';

const UNLOCKED_AT = new Date('2026-11-21T12:00:00Z');
const MATCH_ID = '33333333-3333-4333-8333-333333333333';
const KING_OF_TEMERIA = 22;

const facts = (overrides: Partial<MatchFacts> = {}): MatchFacts => ({
  origin: 'bot',
  faction: 'realms',
  opponent: 'monsters',
  result: 'win',
  rounds: [
    { own: 40, opponent: 30, result: 'loss' },
    { own: 40, opponent: 30, result: 'win' },
    { own: 40, opponent: 30, result: 'win' },
  ],
  leaderUsed: true,
  mutators: [],
  spiesPlayed: 0,
  cardsPlayed: [[27, 2]],
  ...overrides,
});

/**
 * Stores a value the way a JSON column returns it.
 *
 * @param value - Plain data.
 * @returns The same data as a JSON column value.
 */
const asJsonColumn = (value: unknown): Prisma.JsonValue => JSON.parse(JSON.stringify(value));

const oldMatch = (seed: number): MatchReplayRow => {
  const { decks, actions } = playBotMatch(seed);
  return {
    id: MATCH_ID,
    seed: BigInt(seed),
    side: 'p1',
    mode: 'bot',
    decks: asJsonColumn(decks),
    mutators: [],
    actions: asJsonColumn(actions),
  };
};

describe('AchievementsService', () => {
  const repository = {
    listFacts: vi.fn<AchievementsRepository['listFacts']>(),
    listMatchesWithoutFacts: vi.fn<AchievementsRepository['listMatchesWithoutFacts']>(),
    listDailyWithoutFacts: vi.fn<AchievementsRepository['listDailyWithoutFacts']>(),
    setMatchFacts: vi.fn<AchievementsRepository['setMatchFacts']>(),
    setDailyFacts: vi.fn<AchievementsRepository['setDailyFacts']>(),
    markMatchUnreplayable: vi.fn<AchievementsRepository['markMatchUnreplayable']>(),
    markDailyUnreplayable: vi.fn<AchievementsRepository['markDailyUnreplayable']>(),
    listUnlocked: vi.fn<AchievementsRepository['listUnlocked']>(),
    unlock: vi.fn<AchievementsRepository['unlock']>(),
  };
  let service: AchievementsService;

  beforeEach(async () => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
    repository.listFacts.mockResolvedValue([]);
    repository.listMatchesWithoutFacts.mockResolvedValue([]);
    repository.listDailyWithoutFacts.mockResolvedValue([]);
    repository.listUnlocked.mockResolvedValue([]);
    repository.unlock.mockImplementation((_, unlocks) =>
      Promise.resolve(unlocks.map((unlock) => unlock.id)),
    );
    const moduleRef = await Test.createTestingModule({
      providers: [AchievementsService, { provide: AchievementsRepository, useValue: repository }],
    }).compile();
    service = moduleRef.get(AchievementsService);
  });

  describe('unlockNew', () => {
    it('unlocks nothing without matches', async () => {
      await expect(service.unlockNew(PROFILE_ID)).resolves.toEqual([]);
      expect(repository.unlock).not.toHaveBeenCalled();
    });

    it('unlocks the reached achievements with the leader each one gives', async () => {
      repository.listFacts.mockResolvedValue(Array.from({ length: VETERAN_WINS }, () => facts()));
      const unlocked = await service.unlockNew(PROFILE_ID);
      expect(unlocked).toEqual(['first-win', 'realms-veteran']);
      expect(repository.unlock).toHaveBeenCalledWith(PROFILE_ID, [
        { id: 'first-win' },
        { id: 'realms-veteran', reward: KING_OF_TEMERIA },
      ]);
    });

    it('skips the achievements already unlocked', async () => {
      repository.listFacts.mockResolvedValue([facts()]);
      repository.listUnlocked.mockResolvedValue([{ id: 'first-win', unlockedAt: UNLOCKED_AT }]);
      await expect(service.unlockNew(PROFILE_ID)).resolves.toEqual([]);
    });

    it('ignores stored facts that do not match the schema', async () => {
      repository.listFacts.mockResolvedValue([{ result: 'win' }]);
      await expect(service.unlockNew(PROFILE_ID)).resolves.toEqual([]);
    });

    it('replays old matches without facts before measuring', async () => {
      repository.listMatchesWithoutFacts.mockResolvedValue([oldMatch(3)]);
      await service.unlockNew(PROFILE_ID);
      expect(repository.setMatchFacts).toHaveBeenCalledWith(
        MATCH_ID,
        expect.objectContaining({ origin: 'bot', faction: TEST_DECKS.p1.faction }),
      );
    });

    it('logs and marks an old match that cannot be replayed, and goes on', async () => {
      const logged = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      repository.listMatchesWithoutFacts.mockResolvedValue([{ ...oldMatch(3), actions: [] }]);
      await expect(service.unlockNew(PROFILE_ID)).resolves.toEqual([]);
      expect(repository.setMatchFacts).not.toHaveBeenCalled();
      expect(repository.markMatchUnreplayable).toHaveBeenCalledWith(MATCH_ID);
      expect(logged).toHaveBeenCalledWith(
        `Could not rebuild the facts of the match ${MATCH_ID}`,
        expect.any(String),
      );
    });
  });

  describe('list', () => {
    it('shows the progress of locked achievements and the date of unlocked ones', async () => {
      repository.listFacts.mockResolvedValue([facts()]);
      repository.unlock.mockResolvedValue([]);
      repository.listUnlocked.mockResolvedValue([{ id: 'first-win', unlockedAt: UNLOCKED_AT }]);
      const list = await service.list(PROFILE_ID);
      expect(list.find((achievement) => achievement.id === 'first-win')).toEqual({
        id: 'first-win',
        progress: 1,
        goal: 1,
        unlockedAt: UNLOCKED_AT.toISOString(),
      });
      expect(list.find((achievement) => achievement.id === 'realms-veteran')).toEqual({
        id: 'realms-veteran',
        progress: 1,
        goal: VETERAN_WINS,
      });
    });
  });

  describe('stats', () => {
    it('sums up the results, factions, cards and averages', async () => {
      repository.listFacts.mockResolvedValue([
        facts(),
        facts({ faction: 'skellige', result: 'loss', rounds: [], cardsPlayed: [[200, 1]] }),
      ]);
      const stats = await service.stats(PROFILE_ID);
      expect(stats).toMatchObject({
        matches: 2,
        wins: 1,
        losses: 1,
        draws: 0,
        topCards: [
          [27, 2],
          [200, 1],
        ],
        averageRounds: 1.5,
        averageCardsPlayed: 1.5,
      });
      expect(stats.factions.realms).toEqual({ played: 1, wins: 1 });
      expect(stats.factions.skellige).toEqual({ played: 1, wins: 0 });
      expect(stats.factions.monsters).toEqual({ played: 0, wins: 0 });
    });

    it('answers zeros without matches', async () => {
      const stats = await service.stats(PROFILE_ID);
      expect(stats).toMatchObject({ matches: 0, averageRounds: 0, averageCardsPlayed: 0 });
    });
  });
});
