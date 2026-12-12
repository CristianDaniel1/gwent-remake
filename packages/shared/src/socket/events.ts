import type { GameEvent, GameState, PlayerId } from '@gwent/engine';
import { z } from 'zod';
import type { CardMode } from '../api/card-modes';
import { CardModeSchema, GameActionSchema, MutatorsSchema } from '../api/schemas';
import { DeckSchema } from '../schemas/deck';
import type { PlayTournamentMatch } from '../tournament/tournament';

// Multiplayer contracts (Socket.IO). The server validates messages with these schemas;
// the event interfaces type both sides (socket.io and socket.io-client).

/** No 0/O/1/I/L, to avoid confusion when reading the code aloud. */
export const ROOM_CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const ROOM_CODE_LENGTH = 5;

const PlayerNameSchema = z.string().trim().min(1).max(40);

/** Enters a room. A signed-in player plays with the account name and the match goes to its history. */
export const EnterRoomSchema = z.object({
  name: PlayerNameSchema,
  deck: DeckSchema,
});
export type EnterRoom = z.infer<typeof EnterRoomSchema>;

/** Creates a private room: only the host chooses the match rules. */
export const CreateRoomSchema = EnterRoomSchema.extend({
  /** Engine mutator ids; missing means none. */
  mutators: MutatorsSchema.optional(),
  /** Cards the decks may use; missing means free. Collection rooms need an account. */
  cardMode: CardModeSchema.optional(),
});
export type CreateRoom = z.infer<typeof CreateRoomSchema>;

/** Room code: 5 characters from the alphabet above (lowercase is accepted). */
const RoomCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .length(ROOM_CODE_LENGTH)
  .regex(new RegExp('^[' + ROOM_CODE_ALPHABET + ']+$'));

export const JoinRoomSchema = EnterRoomSchema.extend({ code: RoomCodeSchema });
export type JoinRoom = z.infer<typeof JoinRoomSchema>;

/** Watch a room as a spectator. */
export const WatchRoomSchema = z.object({ code: RoomCodeSchema });
export type WatchRoom = z.infer<typeof WatchRoomSchema>;

export const ResumeSessionSchema = z.object({ token: z.uuid() });
export type ResumeSession = z.infer<typeof ResumeSessionSchema>;

/** Quick reactions a player may send in a match (fixed list: no free text to moderate). */
export const EMOTE_IDS = ['hello', 'wellPlayed', 'thanks', 'hmm', 'oops'] as const;
export type EmoteId = (typeof EMOTE_IDS)[number];

export const EmoteMessageSchema = z.object({ emote: z.enum(EMOTE_IDS) });
export type EmoteMessage = z.infer<typeof EmoteMessageSchema>;

export const GameActionMessageSchema = z.object({ action: GameActionSchema });
export type GameActionMessage = z.infer<typeof GameActionMessageSchema>;

export type RoomStatus = 'waiting' | 'playing' | 'finished';

export interface SeatView {
  name: string;
  connected: boolean;
  /** Asked for a rematch on the end screen. */
  wantsRematch: boolean;
}

export interface RoomView {
  code: string;
  /** Seat of whoever receives this message (null for a spectator). */
  you: PlayerId | null;
  status: RoomStatus;
  seats: Record<PlayerId, SeatView | null>;
  /** How many people are watching. */
  spectators: number;
  /** Match rules chosen by the host (engine mutator ids). */
  mutators: string[];
  /** Cards the decks may use, chosen by the host. */
  cardMode: CardMode;
  /** Code of the tournament this room plays a match of. */
  tournament?: string;
}

/** What a spectator receives: the match without any hand (projectFor with no viewer). */
export interface SpectatorUpdate {
  state: GameState;
  events: GameEvent[];
}

/** A match being played now, for the lobby list. */
export interface LiveRoom {
  code: string;
  names: Record<PlayerId, string>;
  round: number;
  spectators: number;
  /** Match rules of the room (engine mutator ids). */
  mutators: string[];
  /** Cards the decks may use. */
  cardMode: CardMode;
}

/** State visible to the player (projectFor) + events from the last move (projectEvents). */
export interface GameUpdate {
  you: PlayerId;
  state: GameState;
  events: GameEvent[];
}

/** A reaction sent by a player, delivered to everyone in the room. */
export interface RoomEmote {
  player: PlayerId;
  emote: EmoteId;
}

/** Joined the room: keep the token to reconnect if the connection drops. */
export interface JoinedRoom {
  token: string;
  room: RoomView;
}

export type RealtimeErrorCode =
  | 'INVALID_MESSAGE'
  | 'INVALID_DECK'
  | 'INVALID_MUTATORS'
  | 'ROOM_NOT_FOUND'
  | 'ROOM_FULL'
  | 'SESSION_NOT_FOUND'
  | 'NOT_IN_ROOM'
  | 'ILLEGAL_ACTION'
  | 'RATE_LIMITED'
  | 'ALREADY_IN_ROOM'
  | 'SAME_ACCOUNT'
  | 'ACCOUNT_REQUIRED'
  | 'CARDS_NOT_OWNED'
  | 'TOURNAMENT_MATCH_NOT_FOUND'
  | 'NOT_YOUR_MATCH'
  | 'MATCH_NOT_READY';

export type Ack<T> = { ok: true; data: T } | { ok: false; error: RealtimeErrorCode };

export type RoomClosedReason = 'opponentLeft' | 'opponentTimedOut';

export interface ClientToServerEvents {
  'room:create': (request: CreateRoom, ack: (res: Ack<JoinedRoom>) => void) => void;
  'room:join': (request: JoinRoom, ack: (res: Ack<JoinedRoom>) => void) => void;
  /** Quick match: waits for the next player in the queue (the answer comes in 'room:joined'). */
  'queue:join': (request: EnterRoom, ack: (res: Ack<{ waiting: number }>) => void) => void;
  'queue:leave': () => void;
  'session:resume': (request: ResumeSession, ack: (res: Ack<JoinedRoom>) => void) => void;
  'game:action': (message: GameActionMessage, ack: (res: Ack<null>) => void) => void;
  'room:rematch': () => void;
  /** Sends a quick reaction to everyone in the room (players and spectators). */
  'room:emote': (message: EmoteMessage, ack: (res: Ack<null>) => void) => void;
  /** Leaves the room (players) or stops watching (spectators). */
  'room:leave': () => void;
  /** Watch a room as a spectator: no hand is visible. */
  'room:watch': (request: WatchRoom, ack: (res: Ack<{ room: RoomView }>) => void) => void;
  /** Matches being played now. */
  'rooms:live': (ack: (res: Ack<LiveRoom[]>) => void) => void;
  /** Enters the room of a tournament match; it starts when both players are in. */
  'tournament:play': (request: PlayTournamentMatch, ack: (res: Ack<JoinedRoom>) => void) => void;
}

export interface ServerToClientEvents {
  /** Paired in the quick match. */
  'room:joined': (joined: JoinedRoom) => void;
  'room:update': (room: RoomView) => void;
  'game:update': (update: GameUpdate) => void;
  'spectate:update': (update: SpectatorUpdate) => void;
  'room:closed': (reason: RoomClosedReason) => void;
  'room:emote': (emote: RoomEmote) => void;
}
