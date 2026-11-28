import { ConflictException, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OTHER_PROFILE_ID, PROFILE_ID, TEST_DECKS } from '../../../test/constants/test.constants';
import { playBotMatch } from '../../../test/helpers/bot-match';
import { Prisma } from '../../generated/prisma/client';
import { AchievementsService } from '../achievements/achievements.service';
import { CampaignService } from '../campaign/campaign.service';
import { CollectionService } from '../collection/collection.service';
import { ProfilesService } from '../profiles/profiles.service';
import type { MatchSummaryRow } from './interfaces/match.interfaces';
import type { OnlineMatchRecord } from './interfaces/match-recorder.interface';
import { MatchReplayer } from './match-replayer';
import { MatchesRepository } from './matches.repository';
import { MatchesService } from './matches.service';

/**
 * Builds a finished online match between Geralt (p1) and Ciri (p2).
 *
 * @param seed - Match seed.
 * @param profileIds - Profile id of each player, when they have one.
 * @param mutators - Match rules chosen by the host.
 * @returns The match as the multiplayer rooms report it.
 */
const onlineMatch = (
  seed: number,
  profileIds: { p1?: string; p2?: string } = {},
  mutators: string[] = [],
): OnlineMatchRecord => {
  const { actions } = playBotMatch(seed, TEST_DECKS, mutators);
  return {
    seed,
    decks: TEST_DECKS,
    mutators,
    actions,
    players: {
      p1: { name: 'Geralt', profileId: profileIds.p1 },
      p2: { name: 'Ciri', profileId: profileIds.p2 },
    },
  };
};

describe('MatchesService.recordOnline', () => {
  let service: MatchesService;
  const repository = { createMany: vi.fn<MatchesRepository['createMany']>() };
  const profiles = { exists: vi.fn<ProfilesService['exists']>() };
  const achievements = { unlockNew: vi.fn<AchievementsService['unlockNew']>() };
  const campaign = {
    ensureCampaignMatch: vi.fn<CampaignService['ensureCampaignMatch']>(),
    recordWin: vi.fn<CampaignService['recordWin']>(),
  };

  beforeEach(async () => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
    repository.createMany.mockResolvedValue([]);
    profiles.exists.mockResolvedValue(true);
    achievements.unlockNew.mockResolvedValue([]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        MatchesService,
        MatchReplayer,
        { provide: MatchesRepository, useValue: repository },
        { provide: ProfilesService, useValue: profiles },
        { provide: CollectionService, useValue: { grantNext: vi.fn() } },
        { provide: AchievementsService, useValue: achievements },
        { provide: CampaignService, useValue: campaign },
      ],
    }).compile();
    service = moduleRef.get(MatchesService);
  });

  it("saves one entry per player with a profile, each from that player's point of view", async () => {
    await service.recordOnline(onlineMatch(5, { p1: PROFILE_ID, p2: OTHER_PROFILE_ID }));

    expect(repository.createMany).toHaveBeenCalledTimes(1);
    const [host, guest] = repository.createMany.mock.calls[0]?.[0] ?? [];
    expect(host).toMatchObject({
      profileId: PROFILE_ID,
      match: { mode: 'online', side: 'p1', opponentName: 'Ciri' },
    });
    expect(guest).toMatchObject({
      profileId: OTHER_PROFILE_ID,
      match: { mode: 'online', side: 'p2', opponentName: 'Geralt' },
    });
  });

  it('saves the facts of each player and unlocks their achievements', async () => {
    await service.recordOnline(onlineMatch(5, { p1: PROFILE_ID, p2: OTHER_PROFILE_ID }));

    const [host, guest] = repository.createMany.mock.calls[0]?.[0] ?? [];
    expect(host?.match.facts).toMatchObject({ origin: 'online', faction: TEST_DECKS.p1.faction });
    expect(guest?.match.facts).toMatchObject({ origin: 'online', faction: TEST_DECKS.p2.faction });
    expect(achievements.unlockNew.mock.calls).toEqual([[PROFILE_ID], [OTHER_PROFILE_ID]]);
  });

  it('gives the two seats opposite results when someone wins', async () => {
    expect(playBotMatch(5).winner).not.toBe('draw');
    await service.recordOnline(onlineMatch(5, { p1: PROFILE_ID, p2: OTHER_PROFILE_ID }));
    const entries = repository.createMany.mock.calls[0]?.[0] ?? [];
    const results = new Set(entries.map((entry) => entry.match.result));
    expect(results).toEqual(new Set(['win', 'loss']));
  });

  it('saves the match rules of the room in every entry', async () => {
    const mutators = ['fullHands', 'noLeaders'];
    await service.recordOnline(onlineMatch(5, { p1: PROFILE_ID, p2: OTHER_PROFILE_ID }, mutators));
    const entries = repository.createMany.mock.calls[0]?.[0] ?? [];
    expect(entries.map((entry) => entry.match.mutators)).toEqual([mutators, mutators]);
  });

  it('skips players without a profile or with a profile that no longer exists', async () => {
    profiles.exists.mockResolvedValue(false);
    await service.recordOnline(onlineMatch(6, { p1: PROFILE_ID }));
    expect(repository.createMany).not.toHaveBeenCalled();
  });

  it('logs instead of throwing when the match cannot be replayed', async () => {
    const logError = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const forged = { ...onlineMatch(6, { p1: PROFILE_ID }), actions: [] };
    await expect(service.recordOnline(forged)).resolves.toBeUndefined();
    expect(repository.createMany).not.toHaveBeenCalled();
    expect(logError).toHaveBeenCalledOnce();
  });

  it('logs instead of throwing when the database fails', async () => {
    const logError = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    repository.createMany.mockRejectedValue(new Error('connection lost'));
    const recording = service.recordOnline(onlineMatch(7, { p1: PROFILE_ID }));
    await expect(recording).resolves.toBeUndefined();
    expect(logError).toHaveBeenCalledOnce();
  });
});

/** Card the fake collection gives for a win. */
const REWARD_CARD = 61;
const HERO_CARD = 86;

/**
 * Finds a seed whose bot match ends with the wanted winner.
 *
 * @param winner - Seat that must win.
 * @returns The seed.
 */
const seedWonBy = (winner: 'p1' | 'p2') => {
  for (let seed = 1; seed < 100; seed++) if (playBotMatch(seed).winner === winner) return seed;
  throw new Error('no seed gives the wanted winner');
};

/**
 * Builds the summary row the repository returns for a saved match.
 *
 * @param reward - Card stored with the match.
 * @returns A valid summary row.
 */
const summaryRow = (reward: number | null = null): MatchSummaryRow => ({
  id: '33333333-3333-4333-8333-333333333333',
  mode: 'bot',
  side: 'p1',
  faction: TEST_DECKS.p1.faction,
  opponent: TEST_DECKS.p2.faction,
  opponentName: null,
  mutators: [],
  result: 'win',
  rounds: [],
  reward,
  createdAt: new Date('2026-11-20T12:00:00Z'),
});

describe('MatchesService.record', () => {
  let service: MatchesService;
  const repository = {
    create: vi.fn<MatchesRepository['create']>(),
    setReward: vi.fn<MatchesRepository['setReward']>(),
  };
  const collection = { grantNext: vi.fn<CollectionService['grantNext']>() };
  const achievements = { unlockNew: vi.fn<AchievementsService['unlockNew']>() };
  const campaign = {
    ensureCampaignMatch: vi.fn<CampaignService['ensureCampaignMatch']>(),
    recordWin: vi.fn<CampaignService['recordWin']>(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    achievements.unlockNew.mockResolvedValue([]);
    repository.create.mockResolvedValue(summaryRow());
    repository.setReward.mockResolvedValue(summaryRow(REWARD_CARD));
    collection.grantNext.mockResolvedValue(REWARD_CARD);
    const moduleRef = await Test.createTestingModule({
      providers: [
        MatchesService,
        MatchReplayer,
        { provide: MatchesRepository, useValue: repository },
        { provide: ProfilesService, useValue: { ensureExists: () => Promise.resolve() } },
        { provide: CollectionService, useValue: collection },
        { provide: AchievementsService, useValue: achievements },
        { provide: CampaignService, useValue: campaign },
      ],
    }).compile();
    service = moduleRef.get(MatchesService);
  });

  const record = (seed: number) => {
    const { decks, actions } = playBotMatch(seed);
    return service.record(PROFILE_ID, { seed, decks, actions });
  };

  it("gives the next card of the deck's faction for a win", async () => {
    const summary = await record(seedWonBy('p1'));
    expect(collection.grantNext).toHaveBeenCalledWith(PROFILE_ID, TEST_DECKS.p1.faction);
    expect(summary.reward).toBe(REWARD_CARD);
  });

  it('returns the achievements the match unlocked', async () => {
    achievements.unlockNew.mockResolvedValue(['first-win']);
    const summary = await record(seedWonBy('p1'));
    expect(achievements.unlockNew).toHaveBeenCalledWith(PROFILE_ID);
    expect(summary.achievements).toEqual(['first-win']);
  });

  it('saves the facts of the match for the achievements', async () => {
    await record(seedWonBy('p1'));
    const [entry] = repository.create.mock.calls[0] ?? [];
    expect(entry?.match.facts).toMatchObject({ origin: 'bot', result: 'win' });
  });

  it('gives the hero of a campaign opponent beaten for the first time', async () => {
    campaign.recordWin.mockResolvedValue(HERO_CARD);
    const seed = seedWonBy('p1');
    const { decks, actions } = playBotMatch(seed);
    const summary = await service.record(PROFILE_ID, {
      seed,
      decks,
      actions,
      campaignOpponent: 'tavern-keeper',
    });
    expect(campaign.ensureCampaignMatch).toHaveBeenCalledWith(
      PROFILE_ID,
      expect.objectContaining({ campaignOpponent: 'tavern-keeper' }),
    );
    expect(campaign.recordWin).toHaveBeenCalledWith(PROFILE_ID, 'tavern-keeper');
    expect(summary.campaignReward).toBe(HERO_CARD);
  });

  it('gives no card for a loss', async () => {
    const summary = await record(seedWonBy('p2'));
    expect(collection.grantNext).not.toHaveBeenCalled();
    expect(summary).not.toHaveProperty('reward');
    expect(summary).not.toHaveProperty('achievements');
  });

  it('refuses the same match twice, so it is never rewarded twice', async () => {
    repository.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('duplicate', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );
    await expect(record(seedWonBy('p1'))).rejects.toBeInstanceOf(ConflictException);
    expect(collection.grantNext).not.toHaveBeenCalled();
  });

  it('saves the same fingerprint for the same match', async () => {
    const seed = seedWonBy('p1');
    await record(seed);
    await record(seed);
    const [first, second] = repository.create.mock.calls.map(([entry]) => entry.fingerprint);
    expect(first).toMatch(/^[0-9a-f]{64}$/);
    expect(second).toBe(first);
  });
});
