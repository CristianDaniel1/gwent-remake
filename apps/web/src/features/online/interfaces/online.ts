import type { DeckList, PlayerId } from '@gwent/engine';
import type {
  CardMode,
  EmoteId,
  ServerToClientEvents,
  ClientToServerEvents,
  RealtimeErrorCode,
  SpectatorUpdate,
  RoomView,
  RoomClosedReason,
  LiveRoom,
} from '@gwent/shared';
import type { Socket } from 'socket.io-client';

export type GameSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export type TimedSocket = ReturnType<GameSocket['timeout']>;

export type OnlinePhase =
  'idle' | 'connecting' | 'searching' | 'waiting' | 'playing' | 'watching' | 'closed';

export type OnlineError = RealtimeErrorCode | 'CONNECTION';

/** Who enters a room: the player's name and deck. */
export interface RoomEntry {
  name: string;
  deck: DeckList;
}

export interface CreateRoomInput extends RoomEntry {
  /** Match rules of the room. */
  mutators?: readonly string[];
  /** Cards the decks may use (free by default). */
  cardMode?: CardMode;
}

export interface JoinRoomInput extends RoomEntry {
  code: string;
}

export interface PlayTournamentInput extends RoomEntry {
  /** Tournament match id. */
  matchId: string;
}

/** The latest view of a watched match; seq tells two updates apart. */
export interface WatchedUpdate extends SpectatorUpdate {
  seq: number;
}

/** A reaction on screen; seq tells two equal reactions apart. */
export interface ShownEmote {
  emote: EmoteId;
  seq: number;
}

export interface OnlineState {
  phase: OnlinePhase;
  room: RoomView | null;
  error: OnlineError | null;
  closedReason: RoomClosedReason | null;
  watched: WatchedUpdate | null;
  /** Reaction on screen for each seat. */
  emotes: Record<PlayerId, ShownEmote | null>;
  /** Hides the opponent's reactions. */
  opponentMuted: boolean;
  /**
   * Creates a private room and joins it.
   *
   * @param input - Player, deck and the rules of the room.
   */
  createRoom(input: CreateRoomInput): Promise<void>;
  /**
   * Joins a room by its code.
   *
   * @param input - Room code, player and deck.
   */
  joinRoom(input: JoinRoomInput): Promise<void>;
  /**
   * Enters the room of a tournament match of the signed-in account.
   *
   * @param input - Tournament match, player and deck.
   */
  playTournament(input: PlayTournamentInput): Promise<void>;
  /**
   * Joins the matchmaking queue.
   *
   * @param input - Player and deck.
   */
  quickMatch(input: RoomEntry): Promise<void>;
  /**
   * Tells which account is signed in. The next request outside a room opens a new connection when
   * the current one was opened by another account (or before the account was known).
   *
   * @param accountId - Signed-in profile id, or "anonymous".
   */
  syncAccount(accountId: string): void;
  /** Leaves the matchmaking queue. */
  cancelSearch(): void;
  /** Asks the opponent for a rematch. */
  rematch(): void;
  /** Leaves the current room. */
  leave(): void;
  /**
   * Sends a quick reaction to the room.
   *
   * @param emote - Reaction id.
   * @returns Resolves with whether the server accepted it.
   */
  sendEmote(emote: EmoteId): Promise<boolean>;
  /**
   * Removes a reaction from the screen, unless a newer one replaced it.
   *
   * @param player - Seat that reacted.
   * @param seq - Sequence number of the reaction to remove.
   */
  clearEmote(player: PlayerId, seq: number): void;
  /** Shows or hides the opponent's reactions. */
  toggleOpponentMuted(): void;
  /**
   * Takes back the seat of the saved room, forgetting it only when the server refuses it.
   *
   * @returns Resolves with whether the seat was taken back.
   */
  resume(): Promise<boolean>;
  /**
   * Watches a room as a spectator.
   *
   * @param code - Room code.
   */
  watch(code: string): Promise<void>;
  /**
   * Lists the matches being played now.
   *
   * @returns The live rooms; rejects when the server refuses or does not answer.
   */
  liveRooms(): Promise<LiveRoom[]>;
}
