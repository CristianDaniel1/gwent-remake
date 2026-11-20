import type { ClientToServerEvents, Profile, ServerToClientEvents } from '@gwent/shared';
import type { Server, Socket } from 'socket.io';

/** What the server keeps on each socket: the signed-in account, read from the handshake cookie. */
export interface GameSocketData {
  profile?: Profile;
  /** Hash of the session token the account came from, to forget it on sign-out. */
  sessionHash?: string;
}

/** Socket of one client, typed with the events shared with the frontend. */
export type GameSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  GameSocketData
>;

/** Socket.IO server, typed with the events shared with the frontend. */
export type GameServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  GameSocketData
>;
