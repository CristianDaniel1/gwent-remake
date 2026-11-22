import { Module, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getLegalActions, randomFrom } from '@gwent/engine';
import type {
  ClientToServerEvents,
  GameUpdate,
  RoomClosedReason,
  ServerToClientEvents,
} from '@gwent/shared';
import { io, type Socket } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { AuthModule } from '../src/modules/auth/auth.module';
import { AuthService } from '../src/modules/auth/auth.service';
import { SESSION_COOKIE } from '../src/modules/auth/constants/auth.constants';
import { hashSessionToken } from '../src/modules/auth/helpers/session-token';
import { CollectionModule } from '../src/modules/collection/collection.module';
import { CollectionService } from '../src/modules/collection/collection.service';
import { RATE_LIMIT_BURST } from '../src/modules/realtime/constants/realtime.constants';
import { MatchesModule } from '../src/modules/matches/matches.module';
import { MatchesService } from '../src/modules/matches/matches.service';
import { RealtimeModule } from '../src/modules/realtime/realtime.module';
import { TournamentMatchError } from '../src/modules/tournaments/errors/tournament-match.error';
import { TournamentsModule } from '../src/modules/tournaments/tournaments.module';
import { TournamentsService } from '../src/modules/tournaments/tournaments.service';
import { OTHER_PROFILE_ID, PROFILE_ID, TEST_DECKS } from './constants/test.constants';

const WAIT_TIMEOUT_MS = 5000;
const POLL_INTERVAL_MS = 10;
const MAX_STEPS = 2000;

/** No database here: finished matches are not recorded. */
@Module({
  providers: [{ provide: MatchesService, useValue: { recordOnline: () => Promise.resolve() } }],
  exports: [MatchesService],
})
class NoDatabaseMatchesModule {}

/** Session token of the signed-in player in these tests. */
const SIGNED_IN_TOKEN = 'signed-in-token';

/** Session token of a second account (the tournament opponent). */
const OTHER_TOKEN = 'other-token';

const ACCOUNT = {
  id: PROFILE_ID,
  name: 'Vesemir',
  username: 'vesemir',
  createdAt: '2026-11-20T12:00:00.000Z',
};

const OTHER_ACCOUNT = {
  id: OTHER_PROFILE_ID,
  name: 'Lambert',
  username: 'lambert',
  createdAt: '2026-11-20T12:00:00.000Z',
};

const ACCOUNTS_BY_TOKEN = new Map([
  [SIGNED_IN_TOKEN, ACCOUNT],
  [OTHER_TOKEN, OTHER_ACCOUNT],
]);

/** Listeners the gateway registered for sign-outs. */
const logoutListeners: ((tokenHash: string) => void)[] = [];

/** No database here: one known session token belongs to an account. */
@Module({
  providers: [
    {
      provide: AuthService,
      useValue: {
        profileForToken: (token?: string) =>
          Promise.resolve((token && ACCOUNTS_BY_TOKEN.get(token)) ?? null),
        onLogout: (listener: (tokenHash: string) => void) => logoutListeners.push(listener),
      },
    },
  ],
  exports: [AuthService],
})
class NoDatabaseAuthModule {}

/** Missing cards the fake collection reports for every deck (empty = the whole deck is owned). */
const missingCards: { cardId: number; count: number; owned: number }[] = [];

/** No database here: the collection answers what the test sets in missingCards. */
@Module({
  providers: [
    {
      provide: CollectionService,
      useValue: { deckIssues: () => Promise.resolve([...missingCards]) },
    },
  ],
  exports: [CollectionService],
})
class NoDatabaseCollectionModule {}

/** The one tournament match of these tests: Vesemir plays p1 and Lambert p2. */
const TOURNAMENT_MATCH_ID = '44444444-4444-4444-8444-444444444444';

const enterMatch = (matchId: string, profileId: string) => {
  if (matchId !== TOURNAMENT_MATCH_ID) throw new TournamentMatchError('TOURNAMENT_MATCH_NOT_FOUND');
  if (profileId !== PROFILE_ID && profileId !== OTHER_PROFILE_ID) {
    throw new TournamentMatchError('NOT_YOUR_MATCH');
  }
  return Promise.resolve({
    tournamentCode: 'CUP23',
    seat: profileId === PROFILE_ID ? ('p1' as const) : ('p2' as const),
    mutators: [],
    cardMode: 'free' as const,
  });
};

/** Results the rooms reported to the fake tournament. */
const reportResult = vi.fn<TournamentsService['reportResult']>(() => Promise.resolve());

/** No database here: one known tournament match, and the results it receives. */
@Module({
  providers: [{ provide: TournamentsService, useValue: { enterMatch, reportResult } }],
  exports: [TournamentsService],
})
class NoDatabaseTournamentsModule {}

type Client = Socket<ServerToClientEvents, ClientToServerEvents>;

const sleep = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

/**
 * Waits until a condition holds, polling it.
 *
 * @param check - Condition to wait for.
 * @throws Error - When the condition does not hold within WAIT_TIMEOUT_MS.
 */
const waitUntil = async (check: () => boolean) => {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > WAIT_TIMEOUT_MS) throw new Error('timed out waiting for the server');
    await sleep(POLL_INTERVAL_MS);
  }
};

describe('multiplayer over Socket.IO (e2e, no database)', () => {
  let app: INestApplication;
  let url: string;
  const sockets: Client[] = [];

  /**
   * Connects a client that keeps the latest view of the match.
   *
   * @param sessionToken - Session cookie of a signed-in player.
   * @returns The socket and what it has seen so far.
   */
  const connectPlayer = (sessionToken?: string) => {
    const socket: Client = io(url, {
      transports: ['websocket'],
      forceNew: true,
      ...(sessionToken && { extraHeaders: { cookie: `${SESSION_COOKIE}=${sessionToken}` } }),
    });
    sockets.push(socket);
    const seen = { update: null as GameUpdate | null, closed: null as RoomClosedReason | null };
    socket.on('game:update', (update) => (seen.update = update));
    socket.on('room:closed', (reason) => (seen.closed = reason));
    return { socket, seen };
  };

  /**
   * Plays random legal moves for both players until the match ends.
   *
   * @param host - Player in p1.
   * @param guest - Player in p2.
   */
  const playToTheEnd = async (
    host: ReturnType<typeof connectPlayer>,
    guest: ReturnType<typeof connectPlayer>,
  ) => {
    const random = randomFrom({ state: 3 });
    const players = [
      { id: 'p1' as const, ...host },
      { id: 'p2' as const, ...guest },
    ];
    await waitUntil(() => !!host.seen.update && !!guest.seen.update);
    for (let step = 0; step < MAX_STEPS; step++) {
      if (host.seen.update?.state.phase === 'gameOver') break;
      const mover = players.find(
        (player) =>
          player.seen.update && getLegalActions(player.seen.update.state, player.id).length > 0,
      );
      const before = mover?.seen.update;
      if (!mover || !before) {
        await sleep(POLL_INTERVAL_MS);
        continue;
      }
      const legal = getLegalActions(before.state, mover.id);
      const action = legal[random.int(legal.length)];
      if (!action) continue;
      const ack = await mover.socket.emitWithAck('game:action', { action });
      expect(ack).toEqual({ ok: true, data: null });
      await waitUntil(() => mover.seen.update !== before);
    }
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [RealtimeModule] })
      .overrideModule(MatchesModule)
      .useModule(NoDatabaseMatchesModule)
      .overrideModule(AuthModule)
      .useModule(NoDatabaseAuthModule)
      .overrideModule(CollectionModule)
      .useModule(NoDatabaseCollectionModule)
      .overrideModule(TournamentsModule)
      .useModule(NoDatabaseTournamentsModule)
      .compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.listen(0);
    url = await app.getUrl();
  });

  afterEach(() => {
    for (const socket of sockets.splice(0)) socket.disconnect();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('lets two clients create/join a room (code in lowercase) and play a whole match', async () => {
    const host = connectPlayer();
    const guest = connectPlayer();

    const created = await host.socket.emitWithAck('room:create', {
      name: 'Geralt',
      deck: TEST_DECKS.p1,
    });
    if (!created.ok) throw new Error(created.error);
    const joined = await guest.socket.emitWithAck('room:join', {
      name: 'Ciri',
      deck: TEST_DECKS.p2,
      code: created.data.room.code.toLowerCase(),
    });
    expect(joined.ok).toBe(true);

    await playToTheEnd(host, guest);

    await waitUntil(() => guest.seen.update?.state.phase === 'gameOver');
    expect(host.seen.update?.state.phase).toBe('gameOver');
    expect(guest.seen.update?.state.result).toBe(host.seen.update?.state.result);
  });

  it('seats a signed-in player with the account name, whatever name the message has', async () => {
    const host = connectPlayer(SIGNED_IN_TOKEN);
    const created = await host.socket.emitWithAck('room:create', {
      name: 'Impostor',
      deck: TEST_DECKS.p1,
    });
    if (!created.ok) throw new Error(created.error);
    expect(created.data.room.seats.p1?.name).toBe('Vesemir');
  });

  it('seats a player who signed out with the name they typed, on the same connection', async () => {
    const host = connectPlayer(SIGNED_IN_TOKEN);
    await waitUntil(() => host.socket.connected);
    for (const listener of logoutListeners) listener(hashSessionToken(SIGNED_IN_TOKEN));
    const created = await host.socket.emitWithAck('room:create', {
      name: 'Geralt',
      deck: TEST_DECKS.p1,
    });
    if (!created.ok) throw new Error(created.error);
    expect(created.data.room.seats.p1?.name).toBe('Geralt');
  });

  describe('tournament matches', () => {
    afterEach(() => reportResult.mockClear());

    it('seats both players of a tournament match and reports the winner', async () => {
      const host = connectPlayer(SIGNED_IN_TOKEN);
      const guest = connectPlayer(OTHER_TOKEN);
      const first = await guest.socket.emitWithAck('tournament:play', {
        matchId: TOURNAMENT_MATCH_ID,
        name: 'Lambert',
        deck: TEST_DECKS.p2,
      });
      if (!first.ok) throw new Error(first.error);
      expect(first.data.room).toMatchObject({ you: 'p2', status: 'waiting', tournament: 'CUP23' });
      const second = await host.socket.emitWithAck('tournament:play', {
        matchId: TOURNAMENT_MATCH_ID,
        name: 'Vesemir',
        deck: TEST_DECKS.p1,
      });
      if (!second.ok) throw new Error(second.error);
      expect(second.data.room).toMatchObject({ you: 'p1', status: 'playing' });

      await playToTheEnd(host, guest);
      await waitUntil(() => reportResult.mock.calls.length > 0);
      const result = host.seen.update?.state.result;
      const winners = { p1: PROFILE_ID, p2: OTHER_PROFILE_ID, draw: null };
      expect(reportResult).toHaveBeenCalledWith(TOURNAMENT_MATCH_ID, winners[result ?? 'draw']);
    });

    it('needs an account and a match of that account', async () => {
      const anonymous = connectPlayer();
      const refused = await anonymous.socket.emitWithAck('tournament:play', {
        matchId: TOURNAMENT_MATCH_ID,
        name: 'Geralt',
        deck: TEST_DECKS.p1,
      });
      expect(refused).toEqual({ ok: false, error: 'ACCOUNT_REQUIRED' });

      const host = connectPlayer(SIGNED_IN_TOKEN);
      const unknown = await host.socket.emitWithAck('tournament:play', {
        matchId: '55555555-5555-4555-8555-555555555555',
        name: 'Vesemir',
        deck: TEST_DECKS.p1,
      });
      expect(unknown).toEqual({ ok: false, error: 'TOURNAMENT_MATCH_NOT_FOUND' });
    });
  });

  describe('collection rooms', () => {
    afterEach(() => missingCards.splice(0));

    it('opens a collection room for an account that owns its deck', async () => {
      const host = connectPlayer(SIGNED_IN_TOKEN);
      const created = await host.socket.emitWithAck('room:create', {
        name: 'Vesemir',
        deck: TEST_DECKS.p1,
        cardMode: 'collection',
      });
      if (!created.ok) throw new Error(created.error);
      expect(created.data.room.cardMode).toBe('collection');
    });

    it('refuses a deck with cards the account does not own', async () => {
      missingCards.push({ cardId: 61, count: 1, owned: 0 });
      const host = connectPlayer(SIGNED_IN_TOKEN);
      const created = await host.socket.emitWithAck('room:create', {
        name: 'Vesemir',
        deck: TEST_DECKS.p1,
        cardMode: 'collection',
      });
      expect(created).toEqual({ ok: false, error: 'CARDS_NOT_OWNED' });
    });

    it('needs an account to create or join a collection room', async () => {
      const anonymous = connectPlayer();
      const refused = await anonymous.socket.emitWithAck('room:create', {
        name: 'Geralt',
        deck: TEST_DECKS.p1,
        cardMode: 'collection',
      });
      expect(refused).toEqual({ ok: false, error: 'ACCOUNT_REQUIRED' });

      const host = connectPlayer(SIGNED_IN_TOKEN);
      const created = await host.socket.emitWithAck('room:create', {
        name: 'Vesemir',
        deck: TEST_DECKS.p1,
        cardMode: 'collection',
      });
      if (!created.ok) throw new Error(created.error);
      const joined = await anonymous.socket.emitWithAck('room:join', {
        name: 'Geralt',
        deck: TEST_DECKS.p2,
        code: created.data.room.code,
      });
      expect(joined).toEqual({ ok: false, error: 'ACCOUNT_REQUIRED' });
    });
  });

  it('seats an anonymous player with the name they typed', async () => {
    const host = connectPlayer('not-a-session');
    const created = await host.socket.emitWithAck('room:create', {
      name: 'Geralt',
      deck: TEST_DECKS.p1,
    });
    if (!created.ok) throw new Error(created.error);
    expect(created.data.room.seats.p1?.name).toBe('Geralt');
  });

  it('starts a room created with mutators using those rules for both players', async () => {
    const host = connectPlayer();
    const guest = connectPlayer();
    const created = await host.socket.emitWithAck('room:create', {
      name: 'Geralt',
      deck: TEST_DECKS.p1,
      mutators: ['fullHands'],
    });
    if (!created.ok) throw new Error(created.error);
    expect(created.data.room.mutators).toEqual(['fullHands']);
    const joined = await guest.socket.emitWithAck('room:join', {
      name: 'Ciri',
      deck: TEST_DECKS.p2,
      code: created.data.room.code,
    });
    if (!joined.ok) throw new Error(joined.error);
    expect(joined.data.room.mutators).toEqual(['fullHands']);
    await waitUntil(() => !!guest.seen.update);
    expect(guest.seen.update?.state.mutators).toEqual(['fullHands']);
  });

  it.each<[Record<string, unknown>, string]>([
    [{ mutators: ['nope'] }, 'INVALID_MUTATORS'],
    [{ mutators: 'fullHands' }, 'INVALID_MESSAGE'],
  ])('rejects a room with the rules %j', async (rules, error) => {
    const { socket } = connectPlayer();
    const created = await socket.emitWithAck('room:create', {
      name: 'Geralt',
      deck: TEST_DECKS.p1,
      ...rules,
    } as never);
    expect(created).toEqual({ ok: false, error });
  });

  it('delivers a reaction to the opponent and rejects one outside the fixed list', async () => {
    const host = connectPlayer();
    const guest = connectPlayer();
    const received: unknown[] = [];
    guest.socket.on('room:emote', (emote) => received.push(emote));
    const created = await host.socket.emitWithAck('room:create', {
      name: 'Geralt',
      deck: TEST_DECKS.p1,
    });
    if (!created.ok) throw new Error(created.error);
    await guest.socket.emitWithAck('room:join', {
      name: 'Ciri',
      deck: TEST_DECKS.p2,
      code: created.data.room.code,
    });

    const sent = await host.socket.emitWithAck('room:emote', { emote: 'wellPlayed' });
    expect(sent).toEqual({ ok: true, data: null });
    await waitUntil(() => received.length === 1);
    expect(received).toEqual([{ player: 'p1', emote: 'wellPlayed' }]);

    const free = await host.socket.emitWithAck('room:emote', { emote: 'you lose' } as never);
    expect(free).toEqual({ ok: false, error: 'INVALID_MESSAGE' });
  });

  it('tells the other player when someone leaves the room', async () => {
    const host = connectPlayer();
    const guest = connectPlayer();
    const created = await host.socket.emitWithAck('room:create', {
      name: 'Geralt',
      deck: TEST_DECKS.p1,
    });
    if (!created.ok) throw new Error(created.error);
    await guest.socket.emitWithAck('room:join', {
      name: 'Ciri',
      deck: TEST_DECKS.p2,
      code: created.data.room.code,
    });

    host.socket.emit('room:leave');
    await waitUntil(() => guest.seen.closed !== null);
    expect(guest.seen.closed).toBe('opponentLeft');
  });

  it('rejects invalid messages and actions outside a room', async () => {
    const { socket } = connectPlayer();
    const joinAck = await socket.emitWithAck('room:join', { name: '', deck: {} } as never);
    expect(joinAck).toEqual({ ok: false, error: 'INVALID_MESSAGE' });
    const actionAck = await socket.emitWithAck('game:action', {
      action: { type: 'PASS', player: 'p1' },
    });
    expect(actionAck).toEqual({ ok: false, error: 'NOT_IN_ROOM' });
  });

  it('ignores a rematch outside a room and keeps the connection working', async () => {
    const { socket } = connectPlayer();
    socket.emit('room:rematch');
    const liveAck = await socket.emitWithAck('rooms:live');
    expect(liveAck).toMatchObject({ ok: true });
  });

  it('answers RATE_LIMITED when a client sends too many messages at once', async () => {
    const { socket } = connectPlayer();
    const acks = await Promise.all(
      Array.from({ length: RATE_LIMIT_BURST + 5 }, () => socket.emitWithAck('rooms:live')),
    );
    expect(acks).toContainEqual({ ok: false, error: 'RATE_LIMITED' });
  });
});
