import type { DeckList, GameAction, GameState, PlayerId } from '@gwent/engine';
import type { CardMode, EnterRoom, RoomStatus } from '@gwent/shared';

/** A player's place at the table. */
export interface Seat {
  token: string;
  name: string;
  deck: DeckList;
  /** Server profile: the finished match goes to its history. */
  profileId?: string | undefined;
  /** null = disconnected (waiting to reconnect). */
  socketId: string | null;
  wantsRematch: boolean;
  /** When the player last sent a reaction (epoch milliseconds). */
  lastEmoteAt?: number;
  graceTimer?: NodeJS.Timeout;
}

/** Where a session token sits: the room and the seat. */
export interface SeatLocation {
  code: string;
  player: PlayerId;
}

/** A multiplayer room, kept in memory. */
export interface Room {
  code: string;
  seats: Record<PlayerId, Seat | null>;
  status: RoomStatus;
  state: GameState | null;
  /** Seed and actions of the current match: enough to replay it. */
  seed: number;
  actions: GameAction[];
  /** Sockets watching the match (they see no hand). */
  spectators: Set<string>;
  /** Match rules chosen by the host (engine mutator ids, no repeats). */
  mutators: string[];
  /** Cards the decks may use, chosen by the host. */
  cardMode: CardMode;
  /** Tournament match this room plays, when it is one. */
  tournament?: TournamentRoom;
  turnTimer?: NodeJS.Timeout;
}

/** Tournament match played in a room. */
export interface TournamentRoom {
  code: string;
  matchId: string;
  /** The last match of the room had a winner: the tournament moved on, no rematch. */
  decided: boolean;
}

/** A player entering the room of a tournament match, as checked by the tournament. */
export interface TournamentSeatRequest extends PlayerEntry {
  matchId: string;
  tournamentCode: string;
  seat: PlayerId;
  mutators: string[];
  cardMode: CardMode;
}

/** A player entering a room: the message plus the signed-in account, read from the session. */
export interface PlayerEntry extends EnterRoom {
  profileId?: string | undefined;
}

/** A player waiting in the quick match queue. */
export interface QueuedPlayer extends PlayerEntry {
  socketId: string;
}
