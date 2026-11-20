import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { getOptionsToken } from '@nestjs/throttler';
import { rewardTrack } from '@gwent/engine';
import {
  ApiErrorSchema,
  dailyChallenge,
  dailyDateOf,
  DailyLeaderboardSchema,
  DeckRecordSchema,
  MatchSummarySchema,
  CollectionSchema,
  ProfileSchema,
  shiftDailyDate,
} from '@gwent/shared';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/config/configure-app';
import { PrismaService } from '../src/prisma/prisma.service';
import {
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
  const builder = Test.createTestingModule({ imports: [AppModule] });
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
    await prisma.$executeRaw`TRUNCATE "DailyEntry", "Match", "Deck", "Session", "CollectionCard", "Profile" CASCADE`;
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

  describe('daily challenge', () => {
    const today = dailyDateOf(new Date());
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
