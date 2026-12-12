import type * as Crypto from 'node:crypto';
import { Logger } from '@nestjs/common';
import { getLegalActions, PLAYER_IDS, randomFrom, type PlayerId } from '@gwent/engine';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  INCOMPLETE_DECK,
  OTHER_PROFILE_ID,
  PROFILE_ID,
  TEST_DECKS,
} from '../../../test/constants/test.constants';
import { FakeNotifier } from '../../../test/helpers/fake-notifier';
import type { MatchRecorder } from '../matches/interfaces/match-recorder.interface';
import type { TournamentReporter } from '../tournaments/interfaces/tournament.interfaces';
import { RealtimeError } from './errors/realtime.error';
import { MAX_MATCH_SEED } from './constants/realtime.constants';
import { RoomsService } from './rooms.service';

/** Seed of the next matches, or null to draw it like production does. */
const matchSeed = vi.hoisted(() => ({ value: null as number | null }));
vi.mock('node:crypto', async (importOriginal) => {
  const actual = await importOriginal<typeof Crypto>();
  return {
    ...actual,
    // Only the match seed is pinned; room codes and tokens stay random
    randomInt: (max: number) =>
      max === MAX_MATCH_SEED && matchSeed.value !== null ? matchSeed.value : actual.randomInt(max),
  };
});
/** With the random moves of playUntilGameOver, this match ends in a win for p2. */
const P2_WINS_SEED = 1;

const OPTIONS = { turnTimeoutMs: 1000, disconnectGraceMs: 5000, emoteCooldownMs: 2000 };
const SOCKETS: Record<PlayerId, string> = { p1: 'socket-p1', p2: 'socket-p2' };
const MAX_STEPS = 2000;
const TOURNAMENT_MATCH_ID = '44444444-4444-4444-8444-444444444444';

describe('RoomsService', () => {
  let rooms: RoomsService;
  let notifier: FakeNotifier;
  const recorder = { recordOnline: vi.fn<MatchRecorder['recordOnline']>() };
  const reporter = { reportResult: vi.fn<TournamentReporter['reportResult']>() };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.restoreAllMocks();
    recorder.recordOnline.mockReset().mockResolvedValue(undefined);
    reporter.reportResult.mockReset().mockResolvedValue(undefined);
    rooms = new RoomsService(OPTIONS, recorder, reporter);
    notifier = new FakeNotifier();
    rooms.setNotifier(notifier);
  });

  afterEach(() => {
    rooms.onModuleDestroy();
    vi.useRealTimers();
    matchSeed.value = null;
  });

  /**
   * Opens a room with both players; the match starts when the second one joins.
   *
   * @param mutators - Match rules chosen by the host.
   * @returns What the host and the guest received when they took their seats.
   */
  const startRoom = (mutators?: string[]) => {
    const host = rooms.create(SOCKETS.p1, {
      name: 'Geralt',
      deck: TEST_DECKS.p1,
      profileId: PROFILE_ID,
      ...(mutators ? { mutators } : {}),
    });
    const guest = rooms.join(SOCKETS.p2, {
      name: 'Ciri',
      deck: TEST_DECKS.p2,
      code: host.room.code,
    });
    return { host, guest };
  };

  /**
   * Reads the latest match update of a player, failing when none arrived.
   *
   * @param player - Seat to read.
   * @returns The latest update sent to that player.
   */
  const lastGameOf = (player: PlayerId) => {
    const update = notifier.lastGame(SOCKETS[player]);
    if (!update) throw new Error(`no update sent to ${player}`);
    return update;
  };

  /** Plays random legal moves, each player using only its own view, until the match ends. */
  const playUntilGameOver = () => {
    const random = randomFrom({ state: 9 });
    for (let step = 0; step < MAX_STEPS; step++) {
      if (lastGameOf('p1').state.phase === 'gameOver') return;
      const mover = PLAYER_IDS.find(
        (player) => getLegalActions(lastGameOf(player).state, player).length > 0,
      );
      if (!mover) throw new Error('nobody can act');
      const legal = getLegalActions(lastGameOf(mover).state, mover);
      const action = legal[random.int(legal.length)];
      if (action) rooms.act(SOCKETS[mover], action);
    }
    throw new Error('the match did not end');
  };

  describe('joining', () => {
    it('creates a room with a 5-letter code and starts the match when the second player joins', () => {
      const { host, guest } = startRoom();
      expect(host.room.code).toMatch(/^[23456789A-HJKMNP-Z]{5}$/);
      expect(guest.room.you).toBe('p2');
      expect(notifier.lastRoom(SOCKETS.p1)).toMatchObject({
        status: 'playing',
        seats: { p1: { name: 'Geralt' }, p2: { name: 'Ciri' } },
      });
      expect(lastGameOf('p1').state.phase).toBe('redraw');
    });

    it('rejects a full room, an unknown room and an unplayable deck', () => {
      const { host } = startRoom();
      const third = { name: 'Yen', deck: TEST_DECKS.p1 };
      expect(() => rooms.join('socket-3', { ...third, code: host.room.code })).toThrow('ROOM_FULL');
      expect(() => rooms.join('socket-3', { ...third, code: 'ZZZZZ' })).toThrow('ROOM_NOT_FOUND');
      expect(() => rooms.create('socket-3', { ...third, deck: INCOMPLETE_DECK })).toThrow(
        'INVALID_DECK',
      );
    });

    it('pairs the second player in the quick match queue with the first', () => {
      expect(rooms.enqueue('queue-1', { name: 'Geralt', deck: TEST_DECKS.p1 })).toEqual({
        waiting: 0,
      });
      expect(rooms.enqueue('queue-2', { name: 'Ciri', deck: TEST_DECKS.p2 })).toEqual({
        waiting: 1,
      });
      expect(notifier.joinedBy.get('queue-1')?.room.you).toBe('p1');
      expect(notifier.joinedBy.get('queue-2')?.room.you).toBe('p2');
      expect(notifier.lastRoom('queue-1')?.status).toBe('playing');
    });

    it('opens collection rooms only for accounts and keeps them to accounts', () => {
      expect(() =>
        rooms.create(SOCKETS.p1, { name: 'Geralt', deck: TEST_DECKS.p1, cardMode: 'collection' }),
      ).toThrow('ACCOUNT_REQUIRED');
      const host = rooms.create(SOCKETS.p1, {
        name: 'Geralt',
        deck: TEST_DECKS.p1,
        profileId: PROFILE_ID,
        cardMode: 'collection',
      });
      expect(host.room.cardMode).toBe('collection');
      expect(rooms.cardModeOf(host.room.code)).toBe('collection');
      expect(() =>
        rooms.join(SOCKETS.p2, { name: 'Ciri', deck: TEST_DECKS.p2, code: host.room.code }),
      ).toThrow('ACCOUNT_REQUIRED');
    });

    it('opens free rooms by default', () => {
      const { host } = startRoom();
      expect(host.room.cardMode).toBe('free');
      expect(rooms.liveRooms()[0]?.cardMode).toBe('free');
    });

    it('does not seat one account on both sides of a room', () => {
      const host = rooms.create(SOCKETS.p1, {
        name: 'Geralt',
        deck: TEST_DECKS.p1,
        profileId: PROFILE_ID,
      });
      const sameAccount = { name: 'Geralt', deck: TEST_DECKS.p2, profileId: PROFILE_ID };
      expect(() => rooms.join(SOCKETS.p2, { ...sameAccount, code: host.room.code })).toThrow(
        'SAME_ACCOUNT',
      );
      expect(notifier.lastRoom(SOCKETS.p1)?.status).toBe('waiting');
    });

    it('keeps an account waiting in the quick match instead of pairing it with itself', () => {
      const account = { name: 'Geralt', deck: TEST_DECKS.p1, profileId: PROFILE_ID };
      rooms.enqueue('queue-1', account);
      expect(() => rooms.enqueue('queue-2', account)).toThrow('SAME_ACCOUNT');
      expect(rooms.enqueue('queue-3', { name: 'Ciri', deck: TEST_DECKS.p2 })).toEqual({
        waiting: 1,
      });
      expect(notifier.joinedBy.get('queue-1')?.room.you).toBe('p1');
    });

    it('does not pair a player who left the queue', () => {
      rooms.enqueue('queue-1', { name: 'Geralt', deck: TEST_DECKS.p1 });
      rooms.dequeue('queue-1');
      expect(rooms.enqueue('queue-2', { name: 'Ciri', deck: TEST_DECKS.p2 })).toEqual({
        waiting: 0,
      });
    });
  });

  describe('mutators', () => {
    it('starts the match with the rules chosen by the host and shows them to both players', () => {
      const { guest } = startRoom(['noLeaders', 'fullHands']);
      expect(guest.room.mutators).toEqual(['noLeaders', 'fullHands']);
      expect(notifier.lastRoom(SOCKETS.p1)?.mutators).toEqual(['noLeaders', 'fullHands']);
      expect(lastGameOf('p2').state.mutators).toEqual(['noLeaders', 'fullHands']);
    });

    it('shows the rules to the host while waiting for the opponent', () => {
      const host = rooms.create(SOCKETS.p1, {
        name: 'Geralt',
        deck: TEST_DECKS.p1,
        mutators: ['inspiration'],
      });
      expect(host.room).toMatchObject({ status: 'waiting', mutators: ['inspiration'] });
    });

    it('drops repeated rules', () => {
      const { host } = startRoom(['noLeaders', 'noLeaders']);
      expect(host.room.mutators).toEqual(['noLeaders']);
    });

    it('rejects an unknown rule without opening a room', () => {
      const request = { name: 'Geralt', deck: TEST_DECKS.p1, mutators: ['nope'] };
      expect(() => rooms.create(SOCKETS.p1, request)).toThrow('INVALID_MUTATORS');
      expect(rooms.openRooms).toBe(0);
    });

    it('plays the quick match without rules', () => {
      rooms.enqueue('queue-1', { name: 'Geralt', deck: TEST_DECKS.p1 });
      rooms.enqueue('queue-2', { name: 'Ciri', deck: TEST_DECKS.p2 });
      expect(notifier.lastRoom('queue-1')?.mutators).toEqual([]);
      expect(notifier.lastGame('queue-2')?.state.mutators).toEqual([]);
    });

    it('keeps the rules in the rematch and sends them to the history', () => {
      startRoom(['fullHands']);
      playUntilGameOver();
      expect(recorder.recordOnline.mock.calls[0]?.[0].mutators).toEqual(['fullHands']);
      rooms.rematch(SOCKETS.p1);
      rooms.rematch(SOCKETS.p2);
      expect(lastGameOf('p1').state.mutators).toEqual(['fullHands']);
    });

    it('lists the rules of a live match', () => {
      startRoom(['noLeaders']);
      expect(rooms.liveRooms()[0]?.mutators).toEqual(['noLeaders']);
    });
  });

  describe('emotes', () => {
    it('delivers a reaction to both players and the spectators', () => {
      const { host } = startRoom();
      rooms.watch('watcher', host.room.code);
      rooms.emote(SOCKETS.p2, 'wellPlayed');
      const expected = [{ player: 'p2', emote: 'wellPlayed' }];
      expect(notifier.emotes.get(SOCKETS.p1)).toEqual(expected);
      expect(notifier.emotes.get(SOCKETS.p2)).toEqual(expected);
      expect(notifier.emotes.get('watcher')).toEqual(expected);
    });

    it('rejects a second reaction before the cooldown and accepts it after', () => {
      startRoom();
      rooms.emote(SOCKETS.p1, 'hello');
      expect(() => rooms.emote(SOCKETS.p1, 'hmm')).toThrow('RATE_LIMITED');
      vi.advanceTimersByTime(OPTIONS.emoteCooldownMs);
      rooms.emote(SOCKETS.p1, 'hmm');
      expect(notifier.emotes.get(SOCKETS.p2)?.map((sent) => sent.emote)).toEqual(['hello', 'hmm']);
    });

    it('keeps a separate cooldown for each player', () => {
      startRoom();
      rooms.emote(SOCKETS.p1, 'hello');
      rooms.emote(SOCKETS.p2, 'hello');
      expect(notifier.emotes.get(SOCKETS.p1)).toHaveLength(2);
    });

    it('rejects a reaction from a socket outside any room', () => {
      expect(() => rooms.emote('stranger', 'hello')).toThrow('NOT_IN_ROOM');
    });

    it('skips a disconnected player', () => {
      startRoom();
      rooms.disconnect(SOCKETS.p2);
      rooms.emote(SOCKETS.p1, 'thanks');
      expect(notifier.emotes.get(SOCKETS.p2)).toBeUndefined();
      expect(notifier.emotes.get(SOCKETS.p1)).toHaveLength(1);
    });
  });

  describe('playing', () => {
    it('sends each player only what they can see', () => {
      startRoom();
      const p1View = lastGameOf('p1');
      const p2View = lastGameOf('p2');
      expect(p1View.you).toBe('p1');
      for (const id of p1View.state.players.p2.hand) expect(p1View.state.cards[id]).toBeUndefined();
      for (const id of p1View.state.players.p1.hand) expect(p1View.state.cards[id]).toBeDefined();
      for (const id of p2View.state.players.p1.hand) expect(p2View.state.cards[id]).toBeUndefined();
      expect(p1View.state.seed).toBe(0);
    });

    it("rejects an action on the opponent's behalf", () => {
      startRoom();
      const act = () => rooms.act(SOCKETS.p1, { type: 'END_REDRAW', player: 'p2' });
      expect(act).toThrow(new RealtimeError('ILLEGAL_ACTION'));
    });

    it('rejects actions and rematches from a socket outside any room', () => {
      expect(() => rooms.act('stranger', { type: 'PASS', player: 'p1' })).toThrow('NOT_IN_ROOM');
      expect(() => rooms.rematch('stranger')).toThrow('NOT_IN_ROOM');
    });

    it('plays a whole match and sends it to the history with everything needed to replay it', () => {
      startRoom();
      playUntilGameOver();
      expect(notifier.lastRoom(SOCKETS.p1)?.status).toBe('finished');
      expect(recorder.recordOnline).toHaveBeenCalledOnce();
      const record = recorder.recordOnline.mock.calls[0]?.[0];
      expect(record?.players).toEqual({
        p1: { name: 'Geralt', profileId: PROFILE_ID },
        p2: { name: 'Ciri', profileId: undefined },
      });
      expect(record?.actions.length).toBeGreaterThan(0);
    });

    it('starts a new match when both players ask for a rematch', () => {
      startRoom();
      playUntilGameOver();
      rooms.rematch(SOCKETS.p1);
      expect(notifier.lastRoom(SOCKETS.p2)?.seats.p1?.wantsRematch).toBe(true);
      rooms.rematch(SOCKETS.p2);
      expect(notifier.lastRoom(SOCKETS.p1)?.status).toBe('playing');
      expect(lastGameOf('p1').state.phase).toBe('redraw');
    });
  });

  describe('tournament matches', () => {
    const seatRequest = (seat: PlayerId) => ({
      name: seat === 'p1' ? 'Geralt' : 'Ciri',
      deck: TEST_DECKS[seat],
      profileId: seat === 'p1' ? PROFILE_ID : OTHER_PROFILE_ID,
      matchId: TOURNAMENT_MATCH_ID,
      tournamentCode: 'CUP23',
      seat,
      mutators: ['noLeaders'],
      cardMode: 'free' as const,
    });

    const startTournamentRoom = () => {
      rooms.playTournament(SOCKETS.p2, seatRequest('p2'));
      return rooms.playTournament(SOCKETS.p1, seatRequest('p1'));
    };

    it('waits for the second player in the same room and plays with the tournament rules', () => {
      const first = rooms.playTournament(SOCKETS.p2, seatRequest('p2'));
      expect(first.room).toMatchObject({ you: 'p2', status: 'waiting', tournament: 'CUP23' });
      const second = rooms.playTournament(SOCKETS.p1, seatRequest('p1'));
      expect(second.room.code).toBe(first.room.code);
      expect(second.room).toMatchObject({ status: 'playing', mutators: ['noLeaders'] });
    });

    it('refuses a seat that is already taken', () => {
      rooms.playTournament(SOCKETS.p1, seatRequest('p1'));
      expect(() => rooms.playTournament('socket-3', seatRequest('p1'))).toThrow('ROOM_FULL');
    });

    it('reports the winner and allows no rematch after a decided match', () => {
      // A random match may end in a draw (replayed in tournaments) or a p1 win: pin one p2 wins
      matchSeed.value = P2_WINS_SEED;
      startTournamentRoom();
      playUntilGameOver();
      expect(lastGameOf('p1').state.result).toBe('p2');
      expect(reporter.reportResult).toHaveBeenCalledWith(TOURNAMENT_MATCH_ID, OTHER_PROFILE_ID);
      rooms.rematch(SOCKETS.p1);
      rooms.rematch(SOCKETS.p2);
      expect(notifier.lastRoom(SOCKETS.p1)?.status).toBe('finished');
    });

    it('opens a new room for the match after the old one closed', () => {
      const first = rooms.playTournament(SOCKETS.p1, seatRequest('p1'));
      rooms.leave(SOCKETS.p1);
      const again = rooms.playTournament('socket-3', seatRequest('p1'));
      expect(again.room.code).not.toBe(first.room.code);
    });
  });

  describe('timers', () => {
    it('makes the automatic move (ends the redraw) for a player who takes too long', () => {
      startRoom();
      vi.advanceTimersByTime(OPTIONS.turnTimeoutMs);
      expect(lastGameOf('p1').state.phase).not.toBe('redraw');
    });

    it('logs an error inside a timer instead of letting it stop the process', () => {
      const logError = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      startRoom();
      vi.spyOn(notifier, 'gameUpdate').mockImplementation(() => {
        throw new Error('socket closed');
      });
      expect(() => vi.advanceTimersByTime(OPTIONS.turnTimeoutMs)).not.toThrow();
      expect(logError).toHaveBeenCalled();
    });
  });

  describe('connection', () => {
    it('keeps the room open on a dropped connection, tells the opponent and resumes with the token', () => {
      const { host } = startRoom();
      rooms.disconnect(SOCKETS.p1);
      expect(notifier.lastRoom(SOCKETS.p2)?.seats.p1?.connected).toBe(false);

      const resumed = rooms.resume('socket-p1-again', host.token);
      expect(resumed.room.you).toBe('p1');
      expect(notifier.lastGame('socket-p1-again')?.you).toBe('p1');
      vi.advanceTimersByTime(OPTIONS.disconnectGraceMs);
      expect(notifier.closed.size).toBe(0);
    });

    it('rejects resuming with an unknown token', () => {
      expect(() => rooms.resume('socket-1', 'unknown-token')).toThrow('SESSION_NOT_FOUND');
    });

    it('closes the room and tells the opponent when there is no reconnection in time', () => {
      startRoom();
      rooms.disconnect(SOCKETS.p1);
      vi.advanceTimersByTime(OPTIONS.disconnectGraceMs);
      expect(notifier.closed.get(SOCKETS.p2)).toBe('opponentTimedOut');
      expect(rooms.openRooms).toBe(0);
    });

    it('closes the room for both players when one leaves', () => {
      startRoom();
      rooms.leave(SOCKETS.p2);
      expect(notifier.closed.get(SOCKETS.p1)).toBe('opponentLeft');
      expect(rooms.openRooms).toBe(0);
    });
  });

  describe('spectators', () => {
    it('lets a spectator watch the match without seeing any hand', () => {
      const { host } = startRoom();
      const { room } = rooms.watch('watcher', host.room.code);
      expect(room.you).toBeNull();
      expect(room.spectators).toBe(1);
      const view = notifier.watched.get('watcher')?.at(-1);
      for (const player of PLAYER_IDS) {
        const hand = view?.state.players[player].hand ?? [];
        expect(hand.length).toBeGreaterThan(0);
        for (const id of hand) expect(view?.state.cards[id]).toBeUndefined();
      }
    });

    it('tells the players how many people are watching', () => {
      const { host } = startRoom();
      rooms.watch('watcher', host.room.code);
      expect(notifier.lastRoom(SOCKETS.p1)?.spectators).toBe(1);
    });

    it('sends every move to the spectators and lists the match as live', () => {
      const { host } = startRoom();
      rooms.watch('watcher', host.room.code);
      const before = notifier.watched.get('watcher')?.length ?? 0;
      rooms.act(SOCKETS.p1, { type: 'END_REDRAW', player: 'p1' });
      expect(notifier.watched.get('watcher')?.length).toBe(before + 1);
      expect(rooms.liveRooms()).toEqual([
        {
          code: host.room.code,
          names: { p1: 'Geralt', p2: 'Ciri' },
          round: 0,
          spectators: 1,
          mutators: [],
          cardMode: 'free',
        },
      ]);
    });

    it('stops sending updates after the spectator leaves, without closing the room', () => {
      const { host } = startRoom();
      rooms.watch('watcher', host.room.code);
      rooms.leave('watcher');
      expect(notifier.lastRoom(SOCKETS.p1)?.spectators).toBe(0);
      expect(rooms.openRooms).toBe(1);
      const received = notifier.watched.get('watcher')?.length;
      rooms.act(SOCKETS.p1, { type: 'END_REDRAW', player: 'p1' });
      expect(notifier.watched.get('watcher')?.length).toBe(received);
    });

    it('tells the spectators when the room closes', () => {
      const { host } = startRoom();
      rooms.watch('watcher', host.room.code);
      rooms.leave(SOCKETS.p2);
      expect(notifier.closed.get('watcher')).toBe('opponentLeft');
    });

    it('rejects watching an unknown room or a room the socket plays in', () => {
      const { host } = startRoom();
      expect(() => rooms.watch('watcher', 'ZZZZZ')).toThrow('ROOM_NOT_FOUND');
      expect(() => rooms.watch(SOCKETS.p1, host.room.code)).toThrow('ALREADY_IN_ROOM');
    });
  });
});
