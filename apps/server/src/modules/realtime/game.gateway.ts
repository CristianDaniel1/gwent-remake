import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  type OnGatewayDisconnect,
  type OnGatewayInit,
} from '@nestjs/websockets';
import type { GameAction } from '@gwent/engine';
import {
  CreateRoomSchema,
  EmoteMessageSchema,
  EnterRoomSchema,
  GameActionMessageSchema,
  JoinRoomSchema,
  PlayTournamentMatchSchema,
  ResumeSessionSchema,
  WatchRoomSchema,
  type Ack,
  type GameUpdate,
  type JoinedRoom,
  type LiveRoom,
  type RealtimeErrorCode,
  type RoomClosedReason,
  type RoomEmote,
  type RoomView,
  type SpectatorUpdate,
} from '@gwent/shared';
import type { z } from 'zod';
import { describeError } from '../../common/helpers/describe-error';
import { AuthService } from '../auth/auth.service';
import { readSessionToken } from '../auth/helpers/session-cookie';
import { CollectionService } from '../collection/collection.service';
import { TournamentMatchError } from '../tournaments/errors/tournament-match.error';
import { TournamentsService } from '../tournaments/tournaments.service';
import { hashSessionToken } from '../auth/helpers/session-token';
import { RealtimeError } from './errors/realtime.error';
import { RateLimiter } from './helpers/rate-limiter';
import type { GameServer, GameSocket } from './interfaces/game-socket.interface';
import type { RoomNotifier } from './interfaces/room-notifier.interface';
import type { PlayerEntry } from './interfaces/room.interfaces';
import { RoomsService } from './rooms.service';

/**
 * Multiplayer entry point: rate-limits and validates each message with the @gwent/shared schemas
 * and forwards it to the RoomsService. The value a handler returns becomes the client's "ack".
 */
@WebSocketGateway()
export class GameGateway implements OnGatewayInit, OnGatewayDisconnect, RoomNotifier {
  private readonly logger = new Logger(GameGateway.name);
  private readonly limiter = new RateLimiter();

  @WebSocketServer()
  private readonly server!: GameServer;

  constructor(
    private readonly rooms: RoomsService,
    private readonly auth: AuthService,
    private readonly collection: CollectionService,
    private readonly tournaments: TournamentsService,
  ) {}

  /** Registers the gateway as the way the rooms talk to the players and reads each new socket's account. */
  afterInit() {
    this.rooms.setNotifier(this);
    this.server.use((socket, next) => void this.identify(socket, next));
    this.auth.onLogout((tokenHash) => this.forgetSession(tokenHash));
  }

  /**
   * Frees the client's rate limit and starts the reconnection wait of its seat.
   *
   * @param client - Socket that disconnected.
   */
  handleDisconnect(client: GameSocket) {
    this.limiter.forget(client.id);
    this.rooms.disconnect(client.id);
  }

  /**
   * Creates a room and seats the client as p1.
   *
   * @param client - Socket that sent the message.
   * @param body - Player name, deck, the match rules and the card mode.
   * @returns The session token and the room, or an error code.
   */
  @SubscribeMessage('room:create')
  createRoom(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ): Promise<Ack<JoinedRoom>> {
    return this.handleAsync(client, CreateRoomSchema, body, async (request) => {
      const entry = { ...request, ...this.accountOf(client) };
      if (request.cardMode === 'collection') await this.ensureOwned(entry);
      return this.rooms.create(client.id, entry);
    });
  }

  /**
   * Seats the client as p2 in a room and starts the match.
   *
   * @param client - Socket that sent the message.
   * @param body - Room code, player name and deck.
   * @returns The session token and the room, or an error code.
   */
  @SubscribeMessage('room:join')
  joinRoom(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ): Promise<Ack<JoinedRoom>> {
    return this.handleAsync(client, JoinRoomSchema, body, async (request) => {
      const entry = { ...request, ...this.accountOf(client) };
      if (this.rooms.cardModeOf(request.code) === 'collection') await this.ensureOwned(entry);
      return this.rooms.join(client.id, entry);
    });
  }

  /**
   * Seats the client in the room of its tournament match; the match starts when both players are in.
   *
   * @param client - Socket that sent the message.
   * @param body - Tournament match id, player name and deck.
   * @returns The session token and the room, or an error code.
   */
  @SubscribeMessage('tournament:play')
  playTournamentMatch(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ): Promise<Ack<JoinedRoom>> {
    return this.handleAsync(client, PlayTournamentMatchSchema, body, async (request) => {
      const entry = { ...request, ...this.accountOf(client) };
      if (!entry.profileId) throw new RealtimeError('ACCOUNT_REQUIRED');
      const match = await this.enterTournamentMatch(request.matchId, entry.profileId);
      if (match.cardMode === 'collection') await this.ensureOwned(entry);
      return this.rooms.playTournament(client.id, { ...entry, ...match, matchId: request.matchId });
    });
  }

  /**
   * Enters the quick match queue, pairing the client with whoever is waiting.
   *
   * @param client - Socket that sent the message.
   * @param body - Player name and deck.
   * @returns 0 when the client waits, 1 when it was paired, or an error code.
   */
  @SubscribeMessage('queue:join')
  joinQueue(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ): Ack<{ waiting: number }> {
    return this.handle(client, EnterRoomSchema, body, (request) =>
      this.rooms.enqueue(client.id, { ...request, ...this.accountOf(client) }),
    );
  }

  /**
   * Leaves the quick match queue.
   *
   * @param client - Socket that sent the message.
   */
  @SubscribeMessage('queue:leave')
  leaveQueue(@ConnectedSocket() client: GameSocket) {
    this.runCommand(client, () => this.rooms.dequeue(client.id));
  }

  /**
   * Takes the seat back after a dropped connection or a reloaded page.
   *
   * @param client - Socket that sent the message.
   * @param body - Session token.
   * @returns The session token and the room, or an error code.
   */
  @SubscribeMessage('session:resume')
  resumeSession(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ): Ack<JoinedRoom> {
    return this.handle(client, ResumeSessionSchema, body, ({ token }) =>
      this.rooms.resume(client.id, token),
    );
  }

  /**
   * Plays an action in the client's match.
   *
   * @param client - Socket that sent the message.
   * @param body - Engine action.
   * @returns An empty success, or an error code when the action is illegal.
   */
  @SubscribeMessage('game:action')
  playAction(@ConnectedSocket() client: GameSocket, @MessageBody() body: unknown): Ack<null> {
    return this.handle(client, GameActionMessageSchema, body, ({ action }) => {
      this.rooms.act(client.id, action as GameAction);
      return null;
    });
  }

  /**
   * Asks for a rematch; the new match starts when both players asked.
   *
   * @param client - Socket that sent the message.
   */
  @SubscribeMessage('room:rematch')
  requestRematch(@ConnectedSocket() client: GameSocket) {
    this.runCommand(client, () => this.rooms.rematch(client.id));
  }

  /**
   * Sends a quick reaction to everyone in the client's room.
   *
   * @param client - Socket that sent the message.
   * @param body - Reaction id from the fixed list.
   * @returns An empty success, or an error code (outside a room or reacting too often).
   */
  @SubscribeMessage('room:emote')
  sendEmote(@ConnectedSocket() client: GameSocket, @MessageBody() body: unknown): Ack<null> {
    return this.handle(client, EmoteMessageSchema, body, ({ emote }) => {
      this.rooms.emote(client.id, emote);
      return null;
    });
  }

  /**
   * Watches a room as a spectator.
   *
   * @param client - Socket that sent the message.
   * @param body - Room code.
   * @returns The room, or an error code.
   */
  @SubscribeMessage('room:watch')
  watchRoom(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ): Ack<{ room: RoomView }> {
    return this.handle(client, WatchRoomSchema, body, ({ code }) =>
      this.rooms.watch(client.id, code),
    );
  }

  /**
   * Lists the matches being played now, for the lobby.
   *
   * @param client - Socket that sent the message.
   * @returns The live rooms, or an error code when rate-limited.
   */
  @SubscribeMessage('rooms:live')
  listLiveRooms(@ConnectedSocket() client: GameSocket): Ack<LiveRoom[]> {
    if (!this.limiter.take(client.id)) return { ok: false, error: 'RATE_LIMITED' };
    return { ok: true, data: this.rooms.liveRooms() };
  }

  /**
   * Leaves the current room (closing it for the opponent) or stops watching it.
   *
   * @param client - Socket that sent the message.
   */
  @SubscribeMessage('room:leave')
  leaveRoom(@ConnectedSocket() client: GameSocket) {
    this.runCommand(client, () => this.rooms.leave(client.id));
  }

  /**
   * Tells a player they took a seat (used by the quick match).
   *
   * @param socketId - Player socket.
   * @param joined - Session token and room.
   */
  joined(socketId: string, joined: JoinedRoom) {
    this.server.to(socketId).emit('room:joined', joined);
  }

  /**
   * Sends the room view (seats, status, spectators).
   *
   * @param socketId - Player or spectator socket.
   * @param room - Room as that socket sees it.
   */
  roomUpdate(socketId: string, room: RoomView) {
    this.server.to(socketId).emit('room:update', room);
  }

  /**
   * Sends a player the match state they can see and the latest events.
   *
   * @param socketId - Player socket.
   * @param update - Projected state and events.
   */
  gameUpdate(socketId: string, update: GameUpdate) {
    this.server.to(socketId).emit('game:update', update);
  }

  /**
   * Sends a spectator the match state without any hand.
   *
   * @param socketId - Spectator socket.
   * @param update - Projected state and events.
   */
  spectatorUpdate(socketId: string, update: SpectatorUpdate) {
    this.server.to(socketId).emit('spectate:update', update);
  }

  /**
   * Tells a socket the room was closed.
   *
   * @param socketId - Player or spectator socket.
   * @param reason - Why the room was closed.
   */
  roomClosed(socketId: string, reason: RoomClosedReason) {
    this.server.to(socketId).emit('room:closed', reason);
  }

  /**
   * Delivers a player's reaction.
   *
   * @param socketId - Player or spectator socket.
   * @param emote - Who reacted and with what.
   */
  emote(socketId: string, emote: RoomEmote) {
    this.server.to(socketId).emit('room:emote', emote);
  }

  /**
   * Reads the account of a new socket from the session cookie of the handshake. A socket without
   * a valid session plays anonymously.
   *
   * @param socket - Socket that is connecting.
   * @param next - Lets the connection go on.
   */
  private async identify(socket: GameSocket, next: () => void) {
    try {
      const token = readSessionToken(socket.handshake.headers.cookie);
      const profile = await this.auth.profileForToken(token);
      if (profile && token) {
        socket.data.profile = profile;
        socket.data.sessionHash = hashSessionToken(token);
      }
    } catch (error) {
      this.logger.error('Could not read the session of a socket', describeError(error));
    } finally {
      next();
    }
  }

  /**
   * Makes the sockets of a session that signed out play anonymously from now on.
   *
   * @param tokenHash - Hash of the token of the session that ended.
   */
  private forgetSession(tokenHash: string) {
    for (const socket of this.server.sockets.sockets.values()) {
      if (socket.data.sessionHash !== tokenHash) continue;
      delete socket.data.profile;
      delete socket.data.sessionHash;
    }
  }

  /**
   * Name and profile of a signed-in player: they play with the account name and the match goes to
   * their history.
   *
   * @param client - Socket that sent the message.
   * @returns The account fields to add to the request (none for an anonymous player).
   */
  private accountOf(client: GameSocket): Partial<PlayerEntry> {
    const { profile } = client.data;
    return profile ? { name: profile.name, profileId: profile.id } : {};
  }

  /**
   * Runs a message that has a body: rate limit, validation and error handling.
   *
   * @param client - Socket that sent the message.
   * @param schema - Schema of the message body.
   * @param body - Raw message body.
   * @param run - Service call with the validated body.
   * @returns The service result, or the error code to send back.
   */
  private handle<S extends z.ZodType, T>(
    client: GameSocket,
    schema: S,
    body: unknown,
    run: (request: z.infer<S>) => T,
  ): Ack<T> {
    if (!this.limiter.take(client.id)) return { ok: false, error: 'RATE_LIMITED' };
    const parsed = schema.safeParse(body);
    if (!parsed.success) return { ok: false, error: 'INVALID_MESSAGE' };
    try {
      return { ok: true, data: run(parsed.data) };
    } catch (error) {
      return this.toFailure(error);
    }
  }

  /**
   * Runs a message whose answer needs the database: rate limit, validation and error handling.
   *
   * @param client - Socket that sent the message.
   * @param schema - Schema of the message body.
   * @param body - Raw message body.
   * @param run - Service call with the validated body.
   * @returns The service result, or the error code to send back.
   */
  private async handleAsync<S extends z.ZodType, T>(
    client: GameSocket,
    schema: S,
    body: unknown,
    run: (request: z.infer<S>) => Promise<T>,
  ): Promise<Ack<T>> {
    if (!this.limiter.take(client.id)) return { ok: false, error: 'RATE_LIMITED' };
    const parsed = schema.safeParse(body);
    if (!parsed.success) return { ok: false, error: 'INVALID_MESSAGE' };
    try {
      const data = await run(parsed.data);
      return { ok: true, data };
    } catch (error) {
      return this.toFailure(error);
    }
  }

  private toFailure(error: unknown): { ok: false; error: RealtimeErrorCode } {
    if (error instanceof RealtimeError) return { ok: false, error: error.code };
    this.logger.error('Message failed', describeError(error));
    return { ok: false, error: 'INVALID_MESSAGE' };
  }

  /**
   * Checks that a player of a collection room is signed in and owns every card of the deck.
   *
   * @param entry - Player entering the room.
   * @throws RealtimeError - ACCOUNT_REQUIRED or CARDS_NOT_OWNED.
   */
  private async ensureOwned(entry: PlayerEntry) {
    if (!entry.profileId) throw new RealtimeError('ACCOUNT_REQUIRED');
    const issues = await this.collection.deckIssues(entry.profileId, entry.deck);
    if (issues.length) throw new RealtimeError('CARDS_NOT_OWNED');
  }

  /**
   * Asks the tournament whether the account plays the match now.
   *
   * @param matchId - Tournament match id.
   * @param profileId - Signed-in account.
   * @returns The room seat, match rules and card mode.
   * @throws RealtimeError - TOURNAMENT_MATCH_NOT_FOUND, NOT_YOUR_MATCH or MATCH_NOT_READY.
   */
  private async enterTournamentMatch(matchId: string, profileId: string) {
    try {
      return await this.tournaments.enterMatch(matchId, profileId);
    } catch (error) {
      if (error instanceof TournamentMatchError) throw new RealtimeError(error.code);
      throw error;
    }
  }

  /**
   * Runs a message without a body or answer: rate limit and error handling. A rejected command
   * (for example a rematch outside a room) is ignored.
   *
   * @param client - Socket that sent the message.
   * @param run - Service call.
   */
  private runCommand(client: GameSocket, run: () => void): void {
    if (!this.limiter.take(client.id)) return;
    try {
      run();
    } catch (error) {
      if (!(error instanceof RealtimeError)) {
        this.logger.error('Message failed', describeError(error));
      }
    }
  }
}
