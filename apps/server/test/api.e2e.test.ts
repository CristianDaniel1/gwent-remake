import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { getOptionsToken } from '@nestjs/throttler';
import {
  findAchievement,
  findCampaignOpponent,
  matchFacts,
  replayMatch,
  rewardTrack,
} from '@gwent/engine';
import {
  AchievementListSchema,
  CampaignProgressSchema,
  ApiErrorSchema,
  dailyChallenge,
  dailyDateOf,
  DailyLeaderboardSchema,
  DeckRecordSchema,
  MatchSummarySchema,
  CollectionSchema,
  PlayerStatsSchema,
  ProfileSchema,
  TournamentSchema,
  TournamentSummarySchema,
  shiftDailyDate,
} from '@gwent/shared';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/config/configure-app';
import { DAILY_CLOCK } from '../src/modules/daily/constants/daily.constants';
import { Prisma } from '../src/generated/prisma/client';
import { PrismaService } from '../src/prisma/prisma.service';
import {
  DAILY_TEST_NOW,
  IMPOSSIBLE_DECK,
  MISSING_ID,
  P1_RESULT_BY_WINNER,
  TEST_DECKS,
  TEST_DB,
  TEST_PASSWORD,
} from './constants/test.constants';
import { playBotMatch } from './helpers/bot-match';
import { findDailyMatch, type DailyMatch } from './helpers/daily-match';

const databaseUrl = inject('testDatabaseUrl');

/** Time to find the daily matches the tests send (the bot plays several matches), in milliseconds. */
const DAILY_MATCHES_TIMEOUT_MS = 60_000;

/** Sign-in attempts per minute in the rate limit test. */
const STRICT_AUTH_RATE_LIMIT = 3;

/**
 * Starts the application on the test database.
 *
 * @param authRateLimit - Sign-in attempts allowed per minute (default: the test configuration).
 * @returns The started application.
 */
const startApp = async (authRateLimit?: number) => {
  process.env.DATABASE_URL = databaseUrl ?? '';
  const builder = Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(DAILY_CLOCK)
    .useValue({ now: () => DAILY_TEST_NOW });
  if (authRateLimit) {
    builder.overrideProvider(getOptionsToken()).useValue({
      throttlers: [{ ttl: 60_000, limit: authRateLimit }],
    });
  }
  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false });
  configureApp(app);
  await app.init();
  return app;
};

describe.skipIf(!databaseUrl)('API (e2e, gwent_test database)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await startApp();
    prisma = app.get(PrismaService);
    const [connected] = await prisma.$queryRaw<
      { name: string }[]
    >`SELECT current_database() AS name`;
    if (connected?.name !== TEST_DB) {
      throw new Error(`The tests would empty the database ${connected?.name}, not ${TEST_DB}`);
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  beforeEach(async () => {
    await prisma.$executeRaw`TRUNCATE "Achievement", "DailyEntry", "Match", "Deck", "Session", "CollectionCard", "Profile" CASCADE`;
  });

  /**
   * Creates an account and keeps its session cookie in an agent.
   *
   * @param username - Login name.
   * @param claimProfileId - Profile from before accounts to keep.
   * @returns The agent that sends the cookie and the new profile.
   */
  const signUp = async (username = 'Ciri', claimProfileId?: string) => {
    const agent = request.agent(app.getHttpServer());
    const response = await agent
      .post('/api/auth/register')
      .send({ username, password: TEST_PASSWORD, ...(claimProfileId && { claimProfileId }) })
      .expect(201);
    return { agent, profile: ProfileSchema.parse(response.body) };
  };

  const createDeck = async (agent: ReturnType<typeof request.agent>, profileId: string) => {
    const response = await agent
      .post(`/api/profiles/${profileId}/decks`)
      .send({ name: 'Norte', deck: TEST_DECKS.p1 })
      .expect(201);
    return DeckRecordSchema.parse(response.body);
  };

  /**
   * Reads an error response in the API format.
   *
   * @param body - Response body.
   * @returns The parsed error.
   */
  const toError = (body: unknown) => ApiErrorSchema.parse(body);

  it('reports healthy when the database is up', async () => {
    await http().get('/api/health').expect(200, { status: 'ok', database: 'ok' });
  });

  describe('accounts', () => {
    it('creates an account, keeps it signed in with an httpOnly cookie and signs it out', async () => {
      const agent = request.agent(app.getHttpServer());
      const created = await agent
        .post('/api/auth/register')
        .send({ username: 'Geralt', password: TEST_PASSWORD })
        .expect(201);
      expect(created.body).toMatchObject({ name: 'Geralt', username: 'geralt' });
      expect(created.headers['set-cookie']?.[0]).toMatch(/^gwent_session=.+HttpOnly/);

      const session = await agent.get('/api/auth/session').expect(200);
      expect(session.body).toEqual({ profile: created.body });
      await agent.post('/api/auth/logout').expect(204);
      await agent.get('/api/auth/session').expect(200, {});
    });

    it('signs in with the username in any casing', async () => {
      await signUp('Geralt');
      const agent = request.agent(app.getHttpServer());
      await agent
        .post('/api/auth/login')
        .send({ username: 'GERALT', password: TEST_PASSWORD })
        .expect(200);
      const session = await agent.get('/api/auth/session').expect(200);
      expect(session.body.profile).toMatchObject({ username: 'geralt' });
    });

    it('answers a wrong password and an unknown username with the same message', async () => {
      await signUp('Geralt');
      const wrong = await http()
        .post('/api/auth/login')
        .send({ username: 'Geralt', password: 'not-the-password' })
        .expect(401);
      const unknown = await http()
        .post('/api/auth/login')
        .send({ username: 'Lambert', password: TEST_PASSWORD })
        .expect(401);
      expect(toError(wrong.body)).toEqual(toError(unknown.body));
      expect(toError(wrong.body).message).toBe('Invalid username or password');
    });

    it('does not let two accounts share a username, whatever the casing', async () => {
      await signUp('Geralt');
      const response = await http()
        .post('/api/auth/register')
        .send({ username: 'geralt', password: TEST_PASSWORD })
        .expect(409);
      expect(toError(response.body)).toMatchObject({ error: 'CONFLICT' });
    });

    it('answers an invalid username or a short password with VALIDATION_ERROR', async () => {
      const name = await http()
        .post('/api/auth/register')
        .send({ username: 'gé', password: TEST_PASSWORD })
        .expect(400);
      expect(toError(name.body).error).toBe('VALIDATION_ERROR');
      await http()
        .post('/api/auth/register')
        .send({ username: 'Geralt', password: '123' })
        .expect(400);
    });

    it('keeps the decks of a profile from before accounts when it is claimed', async () => {
      const old = await prisma.profile.create({ data: { name: 'Antigo' } });
      await prisma.deck.create({
        data: { profileId: old.id, name: 'Velho', faction: 'realms', leader: 22, cards: [] },
      });
      const { agent, profile } = await signUp('Vesemir', old.id);
      expect(profile.id).toBe(old.id);
      const decks = await agent.get(`/api/profiles/${old.id}/decks`).expect(200);
      expect(decks.body).toEqual([expect.objectContaining({ name: 'Velho' })]);
    });

    it('does not let a new account take over an account that already exists', async () => {
      const { profile: owner } = await signUp('Vesemir');
      const { profile: other } = await signUp('Eskel', owner.id);
      expect(other.id).not.toBe(owner.id);
    });

    it('answers a browser without an account with an empty session, not an error', async () => {
      await http().get('/api/auth/session').expect(200, {});
    });
  });

  describe('decks', () => {
    it('creates, updates, lists and deletes a deck', async () => {
      const { agent, profile } = await signUp();
      const { id } = profile;
      const created = await createDeck(agent, id);
      await agent
        .put(`/api/profiles/${id}/decks/${created.id}`)
        .send({ name: 'Norte 2', deck: TEST_DECKS.p1 })
        .expect(200);
      const list = await agent.get(`/api/profiles/${id}/decks`).expect(200);
      expect(list.body).toEqual([
        expect.objectContaining({ name: 'Norte 2', deck: TEST_DECKS.p1 }),
      ]);
      await agent.delete(`/api/profiles/${id}/decks/${created.id}`).expect(204);
      await agent.get(`/api/profiles/${id}/decks`).expect(200, []);
    });

    it('rejects an impossible deck with UNPROCESSABLE_ENTITY and the issues', async () => {
      const { agent, profile } = await signUp();
      const response = await agent
        .post(`/api/profiles/${profile.id}/decks`)
        .send({ name: 'Ruim', deck: IMPOSSIBLE_DECK })
        .expect(422);
      expect(toError(response.body)).toMatchObject({
        error: 'UNPROCESSABLE_ENTITY',
        details: expect.any(Array),
      });
    });

    it("does not let a player read or change another player's decks", async () => {
      const owner = await signUp('Ciri');
      const intruder = await signUp('Yennefer');
      const deck = await createDeck(owner.agent, owner.profile.id);
      const base = `/api/profiles/${owner.profile.id}/decks`;
      const forbidden = await intruder.agent.get(base).expect(403);
      expect(toError(forbidden.body).error).toBe('FORBIDDEN');
      await intruder.agent
        .put(`${base}/${deck.id}`)
        .send({ name: 'Roubado', deck: TEST_DECKS.p1 })
        .expect(403);
      await intruder.agent.delete(`${base}/${deck.id}`).expect(403);
      await http().get(base).expect(401);
    });

    it('accepts the profile id in uppercase', async () => {
      const { agent, profile } = await signUp();
      await agent.get(`/api/profiles/${profile.id.toUpperCase()}/decks`).expect(200, []);
    });

    it("answers a deck that is not the player's with NOT_FOUND", async () => {
      const { agent, profile } = await signUp();
      await agent.delete(`/api/profiles/${profile.id}/decks/${MISSING_ID}`).expect(404);
    });
  });

  describe('matches', () => {
    it('records a match by replaying it on the server and lists it in the history', async () => {
      const { agent, profile } = await signUp();
      const { seed, decks, actions, winner } = playBotMatch(77);

      const saved = await agent
        .post(`/api/profiles/${profile.id}/matches`)
        .send({ seed, decks, actions })
        .expect(201);
      expect(MatchSummarySchema.parse(saved.body)).toMatchObject({
        result: P1_RESULT_BY_WINNER[winner],
        mode: 'bot',
        side: 'p1',
        opponentName: null,
      });

      const history = await agent.get(`/api/profiles/${profile.id}/matches`).expect(200);
      expect(history.body).toEqual([saved.body]);
      const detail = await http().get(`/api/matches/${saved.body.id}`).expect(200);
      expect(detail.body).toMatchObject({ seed, decks, actions });
    });

    it('rejects a tampered match with UNPROCESSABLE_ENTITY', async () => {
      const { agent, profile } = await signUp();
      const { seed, decks, actions } = playBotMatch(77);
      const response = await agent
        .post(`/api/profiles/${profile.id}/matches`)
        .send({ seed, decks, actions: actions.slice(0, -2) })
        .expect(422);
      expect(toError(response.body)).toMatchObject({ error: 'UNPROCESSABLE_ENTITY' });
    });

    it("keeps a player's history to that player", async () => {
      const owner = await signUp('Ciri');
      const intruder = await signUp('Yennefer');
      await intruder.agent.get(`/api/profiles/${owner.profile.id}/matches`).expect(403);
      await http().get(`/api/profiles/${owner.profile.id}/matches`).expect(401);
    });

    it('answers a missing match with NOT_FOUND', async () => {
      await http().get(`/api/matches/${MISSING_ID}`).expect(404);
    });
  });

  describe('collection', () => {
    const seedWonByP1 = () => {
      for (let seed = 1; seed < 100; seed++) if (playBotMatch(seed).winner === 'p1') return seed;
      throw new Error('no seed won by p1');
    };

    it('starts with the starter cards and the first card of each reward track', async () => {
      const { agent, profile } = await signUp();
      const response = await agent.get(`/api/profiles/${profile.id}/collection`).expect(200);
      const collection = CollectionSchema.parse(response.body);
      expect(collection.cards.length).toBeGreaterThan(50);
      expect(collection.tracks.realms).toEqual({
        next: rewardTrack('realms')[0],
        remaining: rewardTrack('realms').length,
      });
    });

    it('gives a card for a recorded win, and only once for the same match', async () => {
      const { agent, profile } = await signUp();
      const seed = seedWonByP1();
      const { decks, actions } = playBotMatch(seed);
      const faction = decks.p1.faction;
      const [firstCard] = rewardTrack(faction);

      const saved = await agent
        .post(`/api/profiles/${profile.id}/matches`)
        .send({ seed, decks, actions })
        .expect(201);
      expect(saved.body.reward).toBe(firstCard);
      const response = await agent.get(`/api/profiles/${profile.id}/collection`).expect(200);
      expect(CollectionSchema.parse(response.body).tracks[faction]?.remaining).toBe(
        rewardTrack(faction).length - 1,
      );

      const again = await agent
        .post(`/api/profiles/${profile.id}/matches`)
        .send({ seed, decks, actions })
        .expect(409);
      expect(toError(again.body).message).toBe('This match was already recorded');
    });

    it("keeps a player's collection to that player", async () => {
      const owner = await signUp('Ciri');
      const intruder = await signUp('Yennefer');
      await intruder.agent.get(`/api/profiles/${owner.profile.id}/collection`).expect(403);
    });
  });

  describe('achievements and statistics', () => {
    /** First bot match p1 wins with every round (unlocks realms-flawless with the test decks). */
    const flawlessSeed = () => {
      for (let seed = 1; seed < 200; seed++) {
        const { decks, actions } = playBotMatch(seed);
        const facts = matchFacts(replayMatch({ seed, decks }, actions), 'p1', 'bot');
        if (facts.result === 'win' && facts.rounds.every((round) => round.result === 'win')) {
          return seed;
        }
      }
      throw new Error('no flawless win for p1');
    };
    const flawlessReward = findAchievement('realms-flawless')?.reward;

    const profileUrl = (profileId: string, path: string) => `/api/profiles/${profileId}/${path}`;

    const recordFlawless = (agent: ReturnType<typeof request.agent>, profileId: string) => {
      const seed = flawlessSeed();
      const { decks, actions } = playBotMatch(seed);
      return agent.post(profileUrl(profileId, 'matches')).send({ seed, decks, actions });
    };

    const ownedCount = async (agent: ReturnType<typeof request.agent>, profileId: string) => {
      const response = await agent.get(profileUrl(profileId, 'collection')).expect(200);
      const cards = new Map(CollectionSchema.parse(response.body).cards);
      return cards.get(flawlessReward ?? -1) ?? 0;
    };

    it('unlocks achievements with a recorded win and gives their leader once', async () => {
      expect(TEST_DECKS.p1.faction).toBe('realms');
      const { agent, profile } = await signUp();
      const saved = await recordFlawless(agent, profile.id).expect(201);
      expect(MatchSummarySchema.parse(saved.body).achievements).toEqual(
        expect.arrayContaining(['first-win', 'realms-flawless']),
      );
      expect(await ownedCount(agent, profile.id)).toBe(1);

      const response = await agent.get(profileUrl(profile.id, 'achievements')).expect(200);
      const list = AchievementListSchema.parse(response.body);
      expect(list.find((achievement) => achievement.id === 'realms-flawless')).toMatchObject({
        progress: 1,
        goal: 1,
        unlockedAt: expect.any(String),
      });
      expect(await ownedCount(agent, profile.id)).toBe(1);
    });

    it('unlocks achievements from matches recorded before they existed', async () => {
      const { agent, profile } = await signUp();
      await recordFlawless(agent, profile.id).expect(201);
      await prisma.match.updateMany({ data: { facts: Prisma.DbNull } });
      await prisma.achievement.deleteMany();

      const response = await agent.get(profileUrl(profile.id, 'achievements')).expect(200);
      const unlocked = AchievementListSchema.parse(response.body).filter(
        (achievement) => achievement.unlockedAt,
      );
      expect(unlocked.map((achievement) => achievement.id)).toContain('realms-flawless');
      expect(await ownedCount(agent, profile.id)).toBe(1);
    });

    it('marks an old match that cannot be replayed any more, so it is not tried again', async () => {
      const { agent, profile } = await signUp();
      await recordFlawless(agent, profile.id).expect(201);
      await prisma.match.updateMany({
        data: { facts: Prisma.DbNull, actions: [{ type: 'PASS', player: 'p2' }] },
      });

      await agent.get(profileUrl(profile.id, 'achievements')).expect(200);
      const marked = await prisma.match.count({
        where: { profileId: profile.id, facts: { equals: Prisma.JsonNull } },
      });
      expect(marked).toBe(1);
      const stats = await agent.get(profileUrl(profile.id, 'stats')).expect(200);
      expect(PlayerStatsSchema.parse(stats.body).matches).toBe(0);
    });

    it('sums up the recorded matches', async () => {
      const { agent, profile } = await signUp();
      await recordFlawless(agent, profile.id).expect(201);
      const response = await agent.get(profileUrl(profile.id, 'stats')).expect(200);
      const stats = PlayerStatsSchema.parse(response.body);
      expect(stats).toMatchObject({ matches: 1, wins: 1, losses: 0, draws: 0, averageRounds: 2 });
      expect(stats.factions.realms).toEqual({ played: 1, wins: 1 });
      expect(stats.topCards.length).toBeGreaterThan(0);
    });

    it("keeps a player's achievements and statistics to that player", async () => {
      const owner = await signUp('Ciri');
      const intruder = await signUp('Yennefer');
      await intruder.agent.get(profileUrl(owner.profile.id, 'achievements')).expect(403);
      await intruder.agent.get(profileUrl(owner.profile.id, 'stats')).expect(403);
      await http().get(profileUrl(owner.profile.id, 'stats')).expect(401);
    });
  });

  describe('campaign', () => {
    const opponent = findCampaignOpponent('tavern-keeper');
    if (!opponent) throw new Error('missing campaign opponent');
    const decks = { p1: TEST_DECKS.p1, p2: opponent.deck };

    /** A finished match against the opponent's deck and rules, won by p1. */
    const campaignWin = (skip = 0) => {
      let found = 0;
      for (let seed = 1; seed < 300; seed++) {
        const match = playBotMatch(seed, decks, [...opponent.mutators]);
        if (match.winner === 'p1' && found++ === skip) return match;
      }
      throw new Error('no campaign win for p1');
    };

    const record = (agent: ReturnType<typeof request.agent>, profileId: string, skip = 0) => {
      const { seed, actions, mutators } = campaignWin(skip);
      return agent
        .post(`/api/profiles/${profileId}/matches`)
        .send({ seed, decks, mutators, actions, campaignOpponent: opponent.id });
    };

    it("gives the opponent's hero for the first win only and keeps the progress", async () => {
      const { agent, profile } = await signUp();
      const first = await record(agent, profile.id).expect(201);
      expect(MatchSummarySchema.parse(first.body).campaignReward).toBe(opponent.reward);
      const second = await record(agent, profile.id, 1).expect(201);
      expect(MatchSummarySchema.parse(second.body).campaignReward).toBeUndefined();

      const progress = await agent.get(`/api/profiles/${profile.id}/campaign`).expect(200);
      expect(CampaignProgressSchema.parse(progress.body)).toEqual({ beaten: [opponent.id] });
      const collection = await agent.get(`/api/profiles/${profile.id}/collection`).expect(200);
      const owned = new Map(CollectionSchema.parse(collection.body).cards);
      expect(owned.get(opponent.reward)).toBe(1);
    });

    it("rejects a campaign match that does not use the opponent's deck", async () => {
      const { agent, profile } = await signUp();
      const seed = 5;
      const { actions } = playBotMatch(seed);
      const response = await agent
        .post(`/api/profiles/${profile.id}/matches`)
        .send({ seed, decks: TEST_DECKS, actions, campaignOpponent: opponent.id })
        .expect(422);
      expect(toError(response.body).message).toBe(
        'The match does not use the opponent deck and rules',
      );
      await agent
        .post(`/api/profiles/${profile.id}/matches`)
        .send({ seed, decks: TEST_DECKS, actions, campaignOpponent: 'missing' })
        .expect(422);
    });

    it('rejects a campaign match played with cards the account does not own', async () => {
      const { agent, profile } = await signUp();
      const mirror = { p1: opponent.deck, p2: opponent.deck };
      const { seed, actions, mutators } = playBotMatch(5, mirror, [...opponent.mutators]);
      const response = await agent
        .post(`/api/profiles/${profile.id}/matches`)
        .send({ seed, decks: mirror, mutators, actions, campaignOpponent: opponent.id })
        .expect(422);
      expect(toError(response.body).message).toBe('The deck uses cards the account does not own');
    });

    it("keeps a player's campaign to that player", async () => {
      const owner = await signUp('Ciri');
      const intruder = await signUp('Yennefer');
      await intruder.agent.get(`/api/profiles/${owner.profile.id}/campaign`).expect(403);
    });
  });

  describe('tournaments', () => {
    type Agent = ReturnType<typeof request.agent>;

    const createTournament = async (agent: Agent, slots = 4) => {
      const response = await agent
        .post('/api/tournaments')
        .send({ name: 'Copa de Kaer Morhen', slots, mutators: ['noLeaders'] })
        .expect(201);
      return TournamentSchema.parse(response.body);
    };

    const joinTournament = (agent: Agent, code: string) =>
      agent.post(`/api/tournaments/${code}/players`);

    it('creates a tournament, lets friends join by code and draws the bracket', async () => {
      const host = await signUp('Vesemir');
      const friend = await signUp('Lambert');
      const created = await createTournament(host.agent);
      expect(created).toMatchObject({
        name: 'Copa de Kaer Morhen',
        status: 'open',
        mutators: ['noLeaders'],
        cardMode: 'free',
        players: [{ id: host.profile.id, name: 'Vesemir' }],
        matches: [],
      });

      await joinTournament(friend.agent, created.code.toLowerCase()).expect(200);
      const started = await host.agent.post(`/api/tournaments/${created.code}/start`).expect(200);
      const tournament = TournamentSchema.parse(started.body);
      expect(tournament.status).toBe('running');
      expect(tournament.matches).toEqual([
        expect.objectContaining({ round: 1, status: 'ready', arrived: { a: false, b: false } }),
      ]);
      const listed = await friend.agent
        .get(`/api/profiles/${friend.profile.id}/tournaments`)
        .expect(200);
      expect(TournamentSummarySchema.array().parse(listed.body)).toEqual([
        expect.objectContaining({ code: created.code, status: 'running', players: 2, slots: 4 }),
      ]);
    });

    it('gives byes to the players without an opponent', async () => {
      const host = await signUp('Vesemir');
      const created = await createTournament(host.agent);
      for (const name of ['Lambert', 'Eskel']) {
        const friend = await signUp(name);
        await joinTournament(friend.agent, created.code).expect(200);
      }
      const started = await host.agent.post(`/api/tournaments/${created.code}/start`).expect(200);
      const { matches } = TournamentSchema.parse(started.body);
      expect(matches.filter((match) => match.decidedBy === 'bye')).toHaveLength(1);
      expect(matches.find((match) => match.round === 2)?.playerB).toBeDefined();
    });

    it('lets the host give a walkover, which crowns the winner of the final', async () => {
      const host = await signUp('Vesemir');
      const friend = await signUp('Lambert');
      const created = await createTournament(host.agent);
      await joinTournament(friend.agent, created.code).expect(200);
      const started = await host.agent.post(`/api/tournaments/${created.code}/start`).expect(200);
      const [final] = TournamentSchema.parse(started.body).matches;
      if (!final) throw new Error('no final');

      const early = await friend.agent
        .post(`/api/tournaments/${created.code}/matches/${final.id}/claim`)
        .expect(409);
      expect(toError(early.body).error).toBe('CONFLICT');
      await friend.agent
        .post(`/api/tournaments/${created.code}/matches/${final.id}/walkover`)
        .send({ winnerId: friend.profile.id })
        .expect(403);

      const decided = await host.agent
        .post(`/api/tournaments/${created.code}/matches/${final.id}/walkover`)
        .send({ winnerId: friend.profile.id })
        .expect(200);
      expect(TournamentSchema.parse(decided.body)).toMatchObject({
        status: 'finished',
        winnerId: friend.profile.id,
        matches: [{ status: 'finished', decidedBy: 'walkover', winnerId: friend.profile.id }],
      });
      await host.agent
        .post(`/api/tournaments/${created.code}/matches/${final.id}/walkover`)
        .send({ winnerId: host.profile.id })
        .expect(409);
    });

    it('keeps the start to the host, with enough players, once', async () => {
      const host = await signUp('Vesemir');
      const friend = await signUp('Lambert');
      const created = await createTournament(host.agent);
      await host.agent.post(`/api/tournaments/${created.code}/start`).expect(409);
      await joinTournament(friend.agent, created.code).expect(200);
      await friend.agent.post(`/api/tournaments/${created.code}/start`).expect(403);
      await host.agent.post(`/api/tournaments/${created.code}/start`).expect(200);
      await host.agent.post(`/api/tournaments/${created.code}/start`).expect(409);
      const late = await signUp('Eskel');
      await joinTournament(late.agent, created.code).expect(409);
    });

    it('lets a player leave before the start, but not the host', async () => {
      const host = await signUp('Vesemir');
      const friend = await signUp('Lambert');
      const created = await createTournament(host.agent);
      await joinTournament(friend.agent, created.code).expect(200);
      const left = await friend.agent
        .delete(`/api/tournaments/${created.code}/players/me`)
        .expect(200);
      expect(TournamentSchema.parse(left.body).players).toHaveLength(1);
      await host.agent.delete(`/api/tournaments/${created.code}/players/me`).expect(409);
    });

    it('never lets players who join at the same time pass the places', async () => {
      const host = await signUp('Vesemir');
      const created = await createTournament(host.agent);
      const friends = await Promise.all(
        ['Lambert', 'Eskel', 'Coen', 'Leo', 'Berengar'].map((name) => signUp(name)),
      );
      const answers = await Promise.all(
        friends.map((friend) => joinTournament(friend.agent, created.code)),
      );
      expect(answers.filter((answer) => answer.status === 200)).toHaveLength(3);
      expect(answers.filter((answer) => answer.status === 409)).toHaveLength(2);
      const read = await http().get(`/api/tournaments/${created.code}`).expect(200);
      expect(TournamentSchema.parse(read.body).players).toHaveLength(4);
    });

    it('refuses a full tournament', async () => {
      const host = await signUp('Vesemir');
      const created = await createTournament(host.agent);
      for (const name of ['Lambert', 'Eskel', 'Coen']) {
        const friend = await signUp(name);
        await joinTournament(friend.agent, created.code).expect(200);
      }
      const late = await signUp('Leo');
      await joinTournament(late.agent, created.code).expect(409);
    });

    it('needs a session to create or join, and answers unknown codes and rules', async () => {
      await http().post('/api/tournaments').send({ name: 'Copa', slots: 4 }).expect(401);
      const host = await signUp('Vesemir');
      await host.agent.get('/api/tournaments/ZZZZZ').expect(404);
      const badRules = await host.agent
        .post('/api/tournaments')
        .send({ name: 'Copa', slots: 4, mutators: ['missing'] })
        .expect(422);
      expect(toError(badRules.body).error).toBe('UNPROCESSABLE_ENTITY');
      await host.agent.post('/api/tournaments').send({ name: 'Copa', slots: 6 }).expect(400);
    });
  });

  describe('daily challenge', () => {
    const today = dailyDateOf(DAILY_TEST_NOW);
    const old = shiftDailyDate(today, -3);
    const submit = (agent: ReturnType<typeof request.agent>, date: string, actions: unknown[]) =>
      agent.post(`/api/daily/${date}/entries`).send({ actions });
    let matches: Record<'win' | 'otherWin' | 'loss' | 'oldWin', DailyMatch>;

    beforeAll(() => {
      const win = findDailyMatch(today, 'p1');
      matches = {
        win,
        otherWin: findDailyMatch(today, 'p1', [win.score]),
        loss: findDailyMatch(today, 'p2'),
        oldWin: findDailyMatch(old, 'p1'),
      };
    }, DAILY_MATCHES_TIMEOUT_MS);

    it('ranks a won challenge and keeps only the best score of each profile', async () => {
      const { agent } = await signUp('Geralt');
      const { win, otherWin } = matches;
      const [high, low] = win.score > otherWin.score ? [win, otherWin] : [otherWin, win];

      const first = await submit(agent, today, high.actions).expect(200);
      expect(first.body.reward).toBe(rewardTrack(dailyChallenge(today).decks.p1.faction)[0]);
      const response = await submit(agent, today, low.actions).expect(200);
      expect(DailyLeaderboardSchema.parse(response.body)).toEqual({
        date: today,
        entries: [{ rank: 1, name: 'Geralt', score: high.score, isYou: true }],
        you: { rank: 1, name: 'Geralt', score: high.score, isYou: true },
      });
    });

    it('lists the ranking without a session and marks the signed-in player', async () => {
      const { agent } = await signUp('Ciri');
      await submit(agent, today, matches.win.actions).expect(200);

      const anonymous = await http().get(`/api/daily/${today}/leaderboard`).expect(200);
      expect(anonymous.body).not.toHaveProperty('you');
      expect(anonymous.body).toMatchObject({ entries: [{ name: 'Ciri', isYou: false }] });
      const own = await agent.get(`/api/daily/${today}/leaderboard`).expect(200);
      expect(own.body.you).toMatchObject({ rank: 1, isYou: true });
    });

    it('rejects a lost challenge and a closed day with UNPROCESSABLE_ENTITY', async () => {
      const { agent } = await signUp();
      const lost = await submit(agent, today, matches.loss.actions).expect(422);
      expect(toError(lost.body).message).toBe('Only won challenges enter the ranking');
      const closed = await submit(agent, old, matches.oldWin.actions).expect(422);
      expect(toError(closed.body).message).toBe('The challenge of this day is closed');
    });

    it('answers an invalid day with VALIDATION_ERROR and a challenge without a session with UNAUTHORIZED', async () => {
      const invalid = await http().get('/api/daily/2026-02-30/leaderboard').expect(400);
      expect(toError(invalid.body).error).toBe('VALIDATION_ERROR');
      await http()
        .post(`/api/daily/${today}/entries`)
        .send({ actions: matches.win.actions })
        .expect(401);
    });
  });
});

describe.skipIf(!databaseUrl)('sign-in rate limit (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await startApp(STRICT_AUTH_RATE_LIMIT);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('answers too many sign-in attempts with TOO_MANY_REQUESTS', async () => {
    const attempt = () =>
      request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ username: 'Nobody', password: TEST_PASSWORD });
    for (let index = 0; index < STRICT_AUTH_RATE_LIMIT; index++) await attempt().expect(401);
    const blocked = await attempt().expect(429);
    expect(ApiErrorSchema.parse(blocked.body).error).toBe('TOO_MANY_REQUESTS');
  });
});
