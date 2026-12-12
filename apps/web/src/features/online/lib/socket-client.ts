import { io } from 'socket.io-client';
import type { GameSocket } from '../interfaces/online';

interface SocketClientOptions {
  /** Registers the event listeners on a new connection. */
  onConnect: (socket: GameSocket) => void;
}

/** The multiplayer connection, opened on demand and tied to the account that opened it. */
export interface SocketClient {
  /** The open connection, if any. */
  current(): GameSocket | null;
  /** Returns the open connection, opening one first when there is none. */
  connect(): GameSocket;
  /**
   * Tells which account is signed in now.
   *
   * @param accountId - Signed-in profile id, or "anonymous".
   */
  setAccount(accountId: string): void;
  /** Closes the connection when it was opened by another account (or before it was known). */
  disconnectIfAccountChanged(): void;
}

/**
 * Creates the multiplayer connection manager.
 *
 * @param options - What to do with each new connection.
 * @returns The connection manager.
 */
export const createSocketClient = ({ onConnect }: SocketClientOptions): SocketClient => {
  let socket: GameSocket | null = null;
  let socketAccount: string | undefined;
  let account: string | undefined;

  return {
    current: () => socket,
    connect: () => {
      if (socket) return socket;
      const opened: GameSocket = io({ transports: ['websocket'] });
      socket = opened;
      socketAccount = account;
      onConnect(opened);
      return opened;
    },
    setAccount: (accountId) => {
      account = accountId;
    },
    disconnectIfAccountChanged: () => {
      if (!socket || socketAccount === account) return;
      socket.disconnect();
      socket = null;
    },
  };
};
