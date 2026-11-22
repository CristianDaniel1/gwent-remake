import { randomInt, randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger, Optional, type OnModuleDestroy } from '@nestjs/common';
import {
  applyAction,
  createGame,
  getMutator,
  PLAYER_IDS,
  projectEvents,
  projectFor,
  validateDeck,
  type DeckList,
  type GameAction,
  type GameEvent,
  type GameState,
  type PlayerId,
} from '@gwent/engine';
import type {
  CardMode,
  CreateRoom,
  EmoteId,
  JoinedRoom,
  LiveRoom,
  RoomClosedReason,
  RoomView,
} from '@gwent/shared';
import { describeError } from '../../common/helpers/describe-error';
import { randomRoomCode } from '../../common/helpers/room-code';
import { MATCH_RECORDER } from '../matches/constants/matches.constants';
import type { MatchRecorder } from '../matches/interfaces/match-recorder.interface';
import { TOURNAMENT_REPORTER } from '../tournaments/constants/tournaments.constants';
import type { TournamentReporter } from '../tournaments/interfaces/tournament.interfaces';
import { MAX_MATCH_SEED, REALTIME_OPTIONS } from './constants/realtime.constants';
import { RealtimeError } from './errors/realtime.error';
import { isSameAccount } from './helpers/accounts';
import { toRoomView } from './helpers/room-view';
import { timeoutAction, waitingFor } from './helpers/turns';
import type { RealtimeOptions } from './interfaces/realtime-options.interface';
import type { RoomNotifier } from './interfaces/room-notifier.interface';
import type {
  PlayerEntry,
  QueuedPlayer,
  Room,
  SeatLocation,
  TournamentSeatRequest,
} from './interfaces/room.interfaces';

/**
 * Multiplayer rooms, in memory. The server is the authority: it keeps the full state,
 * validates each action with the engine and sends each player only what they can see.
 */
@Injectable()
export class RoomsService implements OnModuleDestroy {
  private readonly logger = new Logger(RoomsService.name);
  private readonly rooms = new Map<string, Room>();
  /** token → seat (to reconnect) */
  private readonly seatsByToken = new Map<string, SeatLocation>();
  /** socket → token (to find the room of whoever sent the message) */
  private readonly tokensBySocket = new Map<string, string>();
  /** spectator socket → room code */
  private readonly watching = new Map<string, string>();
  /** tournament match → room code */
  private readonly tournamentRooms = new Map<string, string>();
  private queue: QueuedPlayer[] = [];
  private notifier: RoomNotifier | null = null;

  constructor(
    @Inject(REALTIME_OPTIONS) private readonly options: RealtimeOptions,
    @Optional() @Inject(MATCH_RECORDER) private readonly recorder: MatchRecorder | null = null,
    @Optional()
    @Inject(TOURNAMENT_REPORTER)
    private readonly tournaments: TournamentReporter | null = null,
  ) {}

  /**
   * Sets how the service talks to the players.
   *
   * @param notifier - Sender of the messages (the gateway).
   */
  setNotifier(notifier: RoomNotifier) {
    this.notifier = notifier;
  }

  /** Clears every room timer when the application stops. */
  onModuleDestroy() {
    for (const room of this.rooms.values()) this.clearTimers(room);
  }

  /**
   * Creates a room and seats the player as p1.
   *
   * @param socketId - Player socket.
   * @param request - Player name, deck, signed-in account and the match rules.
   * @returns The session token and the room.
   * @throws RealtimeError - ALREADY_IN_ROOM, INVALID_DECK, INVALID_MUTATORS or ACCOUNT_REQUIRED (a
   * collection room needs an account).
   */
  create(socketId: string, request: CreateRoom & PlayerEntry): JoinedRoom {
    this.assertFree(socketId);
    this.assertPlayable(request.deck);
    const mutators = [...new Set(request.mutators ?? [])];
    if (!mutators.every((id) => getMutator(id))) throw new RealtimeError('INVALID_MUTATORS');
    const cardMode = request.cardMode ?? 'free';
    if (cardMode === 'collection' && !request.profileId) {
      throw new RealtimeError('ACCOUNT_REQUIRED');
    }
    const room: Room = {
      code: this.newCode(),
      seats: { p1: null, p2: null },
      status: 'waiting',
      state: null,
      seed: 0,
      actions: [],
      spectators: new Set(),
      mutators,
      cardMode,
    };
    this.rooms.set(room.code, room);
    return this.seat(room, 'p1', socketId, request);
  }

  /**
   * Seats the player as p2 and starts the match.
   *
   * @param socketId - Player socket.
   * @param request - Room code, player name, deck and signed-in account.
   * @returns The session token and the room.
   * @throws RealtimeError - ALREADY_IN_ROOM, INVALID_DECK, ROOM_NOT_FOUND, ROOM_FULL,
   * ACCOUNT_REQUIRED (a collection room needs an account) or SAME_ACCOUNT (the host is signed in
   * with the same account).
   */
  join(socketId: string, request: PlayerEntry & { code: string }): JoinedRoom {
    this.assertFree(socketId);
    this.assertPlayable(request.deck);
    const room = this.rooms.get(request.code);
    if (!room) throw new RealtimeError('ROOM_NOT_FOUND');
    if (room.seats.p2) throw new RealtimeError('ROOM_FULL');
    if (room.cardMode === 'collection' && !request.profileId) {
      throw new RealtimeError('ACCOUNT_REQUIRED');
    }
    if (isSameAccount(room.seats.p1?.profileId, request.profileId)) {
      throw new RealtimeError('SAME_ACCOUNT');
    }
    const joined = this.seat(room, 'p2', socketId, request);
    this.startGame(room);
    return joined;
  }

  /**
   * Seats a player in the room of a tournament match (creating it for the first one to come) and
   * starts the match when both players are in. The tournament already checked the player.
   *
   * @param socketId - Player socket.
   * @param request - Player, deck, seat and the tournament's rules.
   * @returns The session token and the room.
   * @throws RealtimeError - ALREADY_IN_ROOM, INVALID_DECK or ROOM_FULL (the seat is taken).
   */
  playTournament(socketId: string, request: TournamentSeatRequest): JoinedRoom {
    this.assertFree(socketId);
    this.assertPlayable(request.deck);
    const room = this.tournamentRoom(request);
    if (room.seats[request.seat]) throw new RealtimeError('ROOM_FULL');
    const joined = this.seat(room, request.seat, socketId, request);
    if (room.seats.p1 && room.seats.p2) this.startGame(room);
    return { ...joined, room: toRoomView(room, request.seat) };
  }

  /**
   * Quick match: the first player waits; the second is paired with them in a new room.
   *
   * @param socketId - Player socket.
   * @param request - Player name, deck and signed-in account.
   * @returns 0 when the player waits, 1 when they were paired.
   * @throws RealtimeError - ALREADY_IN_ROOM or INVALID_DECK.
   */
  enqueue(socketId: string, request: PlayerEntry): { waiting: number } {
    this.assertFree(socketId);
    this.assertPlayable(request.deck);
    this.dequeue(socketId);
    const partner = this.queue.shift();
    if (partner && isSameAccount(partner.profileId, request.profileId)) {
      this.queue.unshift(partner);
      throw new RealtimeError('SAME_ACCOUNT');
    }
    if (!partner) {
      this.queue.push({ ...request, socketId });
      return { waiting: 0 };
    }
    const host = this.create(partner.socketId, partner);
    this.notifier?.joined(partner.socketId, host);
    const guest = this.join(socketId, { ...request, code: host.room.code });
    this.notifier?.joined(socketId, guest);
    return { waiting: 1 };
  }

  /**
   * Removes the player from the quick match queue.
   *
   * @param socketId - Player socket.
   */
  dequeue(socketId: string) {
    this.queue = this.queue.filter((queued) => queued.socketId !== socketId);
  }

  /**
   * Gives the seat back to a player who reconnected (dropped connection or reloaded page).
   *
   * @param socketId - New player socket.
   * @param token - Session token received when the player took the seat.
   * @returns The session token and the room.
   * @throws RealtimeError - SESSION_NOT_FOUND when the token or the room no longer exists.
   */
  resume(socketId: string, token: string): JoinedRoom {
    const place = this.seatsByToken.get(token);
    const room = place && this.rooms.get(place.code);
    const seat = place && room?.seats[place.player];
    if (!place || !room || !seat) throw new RealtimeError('SESSION_NOT_FOUND');
    if (seat.socketId) this.tokensBySocket.delete(seat.socketId);
    clearTimeout(seat.graceTimer);
    seat.socketId = socketId;
    this.logger.log(`Room ${room.code}: ${place.player} reconnected`);
    this.tokensBySocket.set(socketId, token);
    this.broadcastRoom(room);
    if (room.state) this.sendGame(room, place.player, []);
    return { token, room: toRoomView(room, place.player) };
  }

  /**
   * Watches a room as a spectator: receives the match without any hand.
   *
   * @param socketId - Spectator socket.
   * @param code - Room code.
   * @returns The room as a spectator sees it.
   * @throws RealtimeError - ALREADY_IN_ROOM or ROOM_NOT_FOUND.
   */
  watch(socketId: string, code: string): { room: RoomView } {
    this.assertFree(socketId);
    const room = this.rooms.get(code);
    if (!room) throw new RealtimeError('ROOM_NOT_FOUND');
    this.stopWatching(socketId);
    room.spectators.add(socketId);
    this.watching.set(socketId, code);
    this.broadcastRoom(room);
    if (room.state) this.sendSpectator(socketId, room.state, []);
    return { room: toRoomView(room, null) };
  }

  /**
   * Lists the matches being played now (both seats taken), for the lobby.
   *
   * @returns The live rooms.
   */
  liveRooms(): LiveRoom[] {
    return [...this.rooms.values()].flatMap((room) => {
      const { p1, p2 } = room.seats;
      if (room.status === 'waiting' || !p1 || !p2 || !room.state) return [];
      return [
        {
          code: room.code,
          names: { p1: p1.name, p2: p2.name },
          round: room.state.round,
          spectators: room.spectators.size,
          mutators: [...room.mutators],
          cardMode: room.cardMode,
        },
      ];
    });
  }

  /**
   * Plays an action of the player in their match.
   *
   * @param socketId - Player socket.
   * @param action - Engine action.
   * @throws RealtimeError - NOT_IN_ROOM, or ILLEGAL_ACTION when the engine rejects the action.
   */
  act(socketId: string, action: GameAction): void {
    const { room, player } = this.locate(socketId);
    if (!room.state || action.player !== player) throw new RealtimeError('ILLEGAL_ACTION');
    this.apply(room, action);
  }

  /**
   * Records that the player wants a rematch; starts it when both players want one.
   *
   * @param socketId - Player socket.
   * @throws RealtimeError - NOT_IN_ROOM.
   */
  rematch(socketId: string): void {
    const { room, player } = this.locate(socketId);
    const seat = room.seats[player];
    if (room.status !== 'finished' || !seat || room.tournament?.decided) return;
    seat.wantsRematch = true;
    if (PLAYER_IDS.every((playerId) => room.seats[playerId]?.wantsRematch)) this.startGame(room);
    else this.broadcastRoom(room);
  }

  /**
   * Sends a player's reaction to everyone in the room.
   *
   * @param socketId - Player socket.
   * @param emote - Reaction id.
   * @throws RealtimeError - NOT_IN_ROOM, or RATE_LIMITED when the previous reaction is too recent.
   */
  emote(socketId: string, emote: EmoteId): void {
    const { room, player } = this.locate(socketId);
    const seat = room.seats[player];
    if (!seat) throw new RealtimeError('NOT_IN_ROOM');
    const now = Date.now();
    if (seat.lastEmoteAt !== undefined && now - seat.lastEmoteAt < this.options.emoteCooldownMs) {
      throw new RealtimeError('RATE_LIMITED');
    }
    seat.lastEmoteAt = now;
    for (const socket of this.roomSockets(room)) this.notifier?.emote(socket, { player, emote });
  }

  /**
   * Leaves the queue, stops watching or closes the player's room for the opponent.
   *
   * @param socketId - Player or spectator socket.
   */
  leave(socketId: string): void {
    this.dequeue(socketId);
    if (this.stopWatching(socketId)) return;
    const token = this.tokensBySocket.get(socketId);
    const place = token && this.seatsByToken.get(token);
    if (!place) return;
    const room = this.rooms.get(place.code);
    if (room) this.close(room, 'opponentLeft');
  }

  /**
   * Handles a dropped connection: waits a while for the reconnection before closing the room.
   *
   * @param socketId - Socket that disconnected.
   */
  disconnect(socketId: string): void {
    this.dequeue(socketId);
    if (this.stopWatching(socketId)) return;
    const token = this.tokensBySocket.get(socketId);
    this.tokensBySocket.delete(socketId);
    const place = token ? this.seatsByToken.get(token) : undefined;
    const room = place ? this.rooms.get(place.code) : undefined;
    const seat = place ? room?.seats[place.player] : undefined;
    if (!room || !seat || seat.socketId !== socketId) return;
    seat.socketId = null;
    this.logger.log(`Room ${room.code}: ${seat.name} disconnected; waiting for reconnection`);
    this.broadcastRoom(room);
    seat.graceTimer = setTimeout(
      () => this.runSafely(room, () => this.close(room, 'opponentTimedOut')),
      this.options.disconnectGraceMs,
    );
  }

  /**
   * Tells which cards the decks of a room may use.
   *
   * @param code - Room code.
   * @returns The card mode, or undefined for an unknown room.
   */
  cardModeOf(code: string): CardMode | undefined {
    return this.rooms.get(code)?.cardMode;
  }

  /** Rooms open right now (for tests and logs). */
  get openRooms(): number {
    return this.rooms.size;
  }

  private tournamentRoom(request: TournamentSeatRequest): Room {
    const code = this.tournamentRooms.get(request.matchId);
    const existing = code && this.rooms.get(code);
    if (existing) return existing;
    const room: Room = {
      code: this.newCode(),
      seats: { p1: null, p2: null },
      status: 'waiting',
      state: null,
      seed: 0,
      actions: [],
      spectators: new Set(),
      mutators: [...request.mutators],
      cardMode: request.cardMode,
      tournament: { code: request.tournamentCode, matchId: request.matchId, decided: false },
    };
    this.rooms.set(room.code, room);
    this.tournamentRooms.set(request.matchId, room.code);
    return room;
  }

  private seat(room: Room, player: PlayerId, socketId: string, request: PlayerEntry): JoinedRoom {
    const token = randomUUID();
    room.seats[player] = {
      token,
      name: request.name,
      deck: request.deck,
      profileId: request.profileId,
      socketId,
      wantsRematch: false,
    };
    this.seatsByToken.set(token, { code: room.code, player });
    this.tokensBySocket.set(socketId, token);
    this.broadcastRoom(room);
    return { token, room: toRoomView(room, player) };
  }

  private startGame(room: Room) {
    const { p1, p2 } = room.seats;
    if (!p1 || !p2) return;
    p1.wantsRematch = p2.wantsRematch = false;
    const seed = randomInt(MAX_MATCH_SEED);
    const { state, events } = createGame({
      seed,
      decks: { p1: p1.deck, p2: p2.deck },
      mutators: room.mutators,
    });
    room.state = state;
    room.seed = seed;
    room.actions = [];
    room.status = 'playing';
    this.broadcastRoom(room);
    for (const player of PLAYER_IDS) this.sendGame(room, player, events);
    this.sendSpectators(room, events);
    this.scheduleTurnTimer(room);
  }

  private apply(room: Room, action: GameAction) {
    if (!room.state) return;
    const result = applyAction(room.state, action);
    if (!result.ok) {
      this.logger.warn(
        `Room ${room.code}: action rejected (${result.error.code}) ${JSON.stringify(action)}; ` +
          `phase ${room.state.phase}, turn of ${room.state.currentPlayer ?? '-'}`,
      );
      throw new RealtimeError('ILLEGAL_ACTION');
    }
    room.state = result.state;
    room.actions.push(action);
    for (const player of PLAYER_IDS) this.sendGame(room, player, result.events);
    this.sendSpectators(room, result.events);
    if (result.state.phase === 'gameOver') {
      room.status = 'finished';
      this.broadcastRoom(room);
      this.record(room);
      this.reportTournament(room);
    }
    this.scheduleTurnTimer(room);
  }

  /** Whoever takes too long gets the automatic move (redraw, choice or pass). */
  private scheduleTurnTimer(room: Room) {
    clearTimeout(room.turnTimer);
    if (!room.state || !waitingFor(room.state).length) return;
    room.turnTimer = setTimeout(
      () => this.runSafely(room, () => this.playTimeoutActions(room)),
      this.options.turnTimeoutMs,
    );
  }

  private playTimeoutActions(room: Room) {
    if (!room.state) return;
    for (const player of waitingFor(room.state)) {
      const action = room.state && timeoutAction(room.state, player);
      if (action) this.apply(room, action);
    }
  }

  /**
   * Runs timer work, logging any error: an exception thrown inside a timer would stop the process.
   *
   * @param room - Room the work belongs to.
   * @param task - Work to run.
   */
  private runSafely(room: Room, task: () => void) {
    try {
      task();
    } catch (error) {
      this.logger.error(`Room ${room.code}: timer failed`, describeError(error));
    }
  }

  /** Sends the finished match to the players' history (in the background). */
  private record(room: Room) {
    const { p1, p2 } = room.seats;
    if (!this.recorder || !p1 || !p2) return;
    void this.recorder.recordOnline({
      seed: room.seed,
      decks: { p1: p1.deck, p2: p2.deck },
      mutators: [...room.mutators],
      actions: [...room.actions],
      players: {
        p1: { name: p1.name, profileId: p1.profileId },
        p2: { name: p2.name, profileId: p2.profileId },
      },
    });
  }

  /** Tells the tournament who won the match of the room (a draw is played again). */
  private reportTournament(room: Room) {
    const result = room.state?.result;
    if (!room.tournament || !this.tournaments || !result) return;
    const winnerId = result === 'draw' ? null : (room.seats[result]?.profileId ?? null);
    room.tournament.decided = !!winnerId;
    void this.tournaments.reportResult(room.tournament.matchId, winnerId);
  }

  private close(room: Room, reason: RoomClosedReason) {
    this.clearTimers(room);
    for (const player of PLAYER_IDS) {
      const seat = room.seats[player];
      if (!seat) continue;
      this.seatsByToken.delete(seat.token);
      if (seat.socketId) {
        this.tokensBySocket.delete(seat.socketId);
        this.notifier?.roomClosed(seat.socketId, reason);
      }
    }
    for (const socketId of room.spectators) {
      this.watching.delete(socketId);
      this.notifier?.roomClosed(socketId, reason);
    }
    this.rooms.delete(room.code);
    if (room.tournament) this.tournamentRooms.delete(room.tournament.matchId);
    this.logger.log(`Room ${room.code} closed (${reason})`);
  }

  private clearTimers(room: Room) {
    clearTimeout(room.turnTimer);
    for (const player of PLAYER_IDS) clearTimeout(room.seats[player]?.graceTimer);
  }

  private sendGame(room: Room, player: PlayerId, events: GameEvent[]) {
    const socketId = room.seats[player]?.socketId;
    if (!socketId || !room.state) return;
    this.notifier?.gameUpdate(socketId, {
      you: player,
      state: projectFor(room.state, player),
      events: projectEvents(events, player),
    });
  }

  /** Removes a spectator; false when the socket was not watching. */
  private stopWatching(socketId: string): boolean {
    const code = this.watching.get(socketId);
    if (!code) return false;
    this.watching.delete(socketId);
    const room = this.rooms.get(code);
    if (room?.spectators.delete(socketId)) this.broadcastRoom(room);
    return true;
  }

  private sendSpectators(room: Room, events: GameEvent[]) {
    if (!room.state) return;
    for (const socketId of room.spectators) this.sendSpectator(socketId, room.state, events);
  }

  private sendSpectator(socketId: string, state: GameState, events: GameEvent[]) {
    this.notifier?.spectatorUpdate(socketId, {
      state: projectFor(state, null),
      events: projectEvents(events, null),
    });
  }

  /** Sockets of the connected players and of the spectators of a room. */
  private roomSockets(room: Room): string[] {
    const players = PLAYER_IDS.flatMap((player) => room.seats[player]?.socketId ?? []);
    return [...players, ...room.spectators];
  }

  private broadcastRoom(room: Room) {
    for (const player of PLAYER_IDS) {
      const socketId = room.seats[player]?.socketId;
      if (socketId) this.notifier?.roomUpdate(socketId, toRoomView(room, player));
    }
    for (const socketId of room.spectators) {
      this.notifier?.roomUpdate(socketId, toRoomView(room, null));
    }
  }

  private locate(socketId: string): { room: Room; player: PlayerId } {
    const token = this.tokensBySocket.get(socketId);
    const place = token && this.seatsByToken.get(token);
    const room = place && this.rooms.get(place.code);
    if (!place || !room) throw new RealtimeError('NOT_IN_ROOM');
    return { room, player: place.player };
  }

  /** Fails when the socket already has a seat; a spectator who decides to play stops watching. */
  private assertFree(socketId: string) {
    if (this.tokensBySocket.has(socketId)) throw new RealtimeError('ALREADY_IN_ROOM');
    this.stopWatching(socketId);
  }

  private assertPlayable(deck: DeckList) {
    if (validateDeck(deck).length) throw new RealtimeError('INVALID_DECK');
  }

  /** Draws room codes until one is not in use. */
  private newCode(): string {
    let code = randomRoomCode();
    while (this.rooms.has(code)) code = randomRoomCode();
    return code;
  }
}
