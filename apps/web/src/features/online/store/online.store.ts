import { opponentOf, type GameAction } from '@gwent/engine';
import type { Ack, JoinedRoom, RoomEmote, RoomView } from '@gwent/shared';
import { create } from 'zustand';
import { useGameStore } from '@/features/game';
import { reportError, reportWarning } from '@/shared/lib/report-error';
import { LIVE_ROOMS_TIMEOUT_MS, MOVE_TIMEOUT_MS, REQUEST_TIMEOUT_MS } from '../constants/online';
import { NO_EMOTES } from '../constants/emotes';
import type { GameSocket, OnlineState } from '../interfaces/online';
import { createSocketClient } from '../lib/socket-client';
import { phaseOf } from '../lib/room';
import { readSeatToken, saveSeatToken } from '../lib/seat-token';

/** Store of the multiplayer connection, room and watched match. */
export const useOnlineStore = create<OnlineState>()((set, get) => {
  let emoteSeq = 0;
  const enterRoom = ({ token, room }: JoinedRoom) => {
    saveSeatToken(token);
    set({ room, phase: phaseOf(room), error: null, closedReason: null });
  };

  const showEmote = ({ player, emote }: RoomEmote) => {
    const { room, opponentMuted } = get();
    if (opponentMuted && room?.you && player !== room.you) return;
    emoteSeq += 1;
    set((current) => ({ emotes: { ...current.emotes, [player]: { emote, seq: emoteSeq } } }));
  };

  const sendMove = async (socket: GameSocket, action: GameAction): Promise<boolean> => {
    try {
      const response = await socket.timeout(MOVE_TIMEOUT_MS).emitWithAck('game:action', { action });
      if (!response.ok) reportWarning('online: move rejected by the server', response.error);
      return response.ok;
    } catch (error) {
      reportError('online: send move', error);
      return false;
    }
  };

  const listen = (socket: GameSocket) => {
    socket.on('room:joined', enterRoom);
    socket.on('room:update', (room) => set({ room, phase: phaseOf(room) }));
    socket.on('game:update', (update) => {
      const opponentName = get().room?.seats[opponentOf(update.you)]?.name ?? '';
      const send = (action: GameAction) => sendMove(socket, action);
      useGameStore.getState().receiveOnline(update, { opponentName, send });
    });
    socket.on('spectate:update', (update) =>
      set((current) => ({ watched: { ...update, seq: (current.watched?.seq ?? 0) + 1 } })),
    );
    socket.on('room:emote', showEmote);
    socket.on('room:closed', (reason) => {
      saveSeatToken(null);
      set({ phase: 'closed', closedReason: reason });
    });
    socket.io.on('reconnect', () => void get().resume());
    socket.on('connect_error', () => {
      if (get().phase === 'connecting') set({ phase: 'idle', error: 'CONNECTION' });
    });
  };

  const client = createSocketClient({ onConnect: listen });

  const dropStaleSocket = () => {
    if (!get().room) client.disconnectIfAccountChanged();
  };

  const request = async <T>(
    run: (connection: GameSocket) => Promise<Ack<T>>,
  ): Promise<T | null> => {
    dropStaleSocket();
    set({ phase: 'connecting', error: null, closedReason: null });
    try {
      const response = await run(client.connect());
      if (response.ok) return response.data;
      set({ phase: 'idle', error: response.error });
    } catch (error) {
      reportError('online: request', error);
      set({ phase: 'idle', error: 'CONNECTION' });
    }
    return null;
  };

  return {
    phase: 'idle',
    room: null,
    error: null,
    closedReason: null,
    watched: null,
    emotes: NO_EMOTES,
    opponentMuted: false,

    createRoom: async ({ name, deck, mutators = [], cardMode = 'free' }) => {
      const joined = await request<JoinedRoom>((connection) =>
        connection
          .timeout(REQUEST_TIMEOUT_MS)
          .emitWithAck('room:create', { name, deck, mutators: [...mutators], cardMode }),
      );
      if (joined) enterRoom(joined);
    },

    joinRoom: async ({ code, name, deck }) => {
      const joined = await request<JoinedRoom>((connection) =>
        connection.timeout(REQUEST_TIMEOUT_MS).emitWithAck('room:join', { code, name, deck }),
      );
      if (joined) enterRoom(joined);
    },

    playTournament: async ({ matchId, name, deck }) => {
      const joined = await request<JoinedRoom>((connection) =>
        connection
          .timeout(REQUEST_TIMEOUT_MS)
          .emitWithAck('tournament:play', { matchId, name, deck }),
      );
      if (joined) enterRoom(joined);
    },

    quickMatch: async ({ name, deck }) => {
      const queued = await request<{ waiting: number }>((connection) =>
        connection.timeout(REQUEST_TIMEOUT_MS).emitWithAck('queue:join', { name, deck }),
      );
      if (queued && get().phase === 'connecting') set({ phase: 'searching' });
    },

    syncAccount: (accountId) => client.setAccount(accountId),

    cancelSearch: () => {
      client.current()?.emit('queue:leave');
      set({ phase: 'idle' });
    },

    rematch: () => {
      client.current()?.emit('room:rematch');
    },

    leave: () => {
      client.current()?.emit('room:leave');
      saveSeatToken(null);
      set({
        phase: 'idle',
        room: null,
        error: null,
        closedReason: null,
        watched: null,
        emotes: NO_EMOTES,
      });
    },

    sendEmote: async (emote) => {
      const socket = client.current();
      if (!socket) return false;
      try {
        const response = await socket
          .timeout(REQUEST_TIMEOUT_MS)
          .emitWithAck('room:emote', { emote });
        return response.ok;
      } catch (error) {
        reportError('online: send emote', error);
        return false;
      }
    },

    clearEmote: (player, seq) => {
      if (get().emotes[player]?.seq !== seq) return;
      set((current) => ({ emotes: { ...current.emotes, [player]: null } }));
    },

    toggleOpponentMuted: () => {
      const { room, opponentMuted, emotes } = get();
      const opponent = room?.you ? opponentOf(room.you) : null;
      set({
        opponentMuted: !opponentMuted,
        emotes: opponent && !opponentMuted ? { ...emotes, [opponent]: null } : emotes,
      });
    },

    resume: async () => {
      const token = readSeatToken();
      if (!token) return false;
      try {
        const response = await client
          .connect()
          .timeout(REQUEST_TIMEOUT_MS)
          .emitWithAck('session:resume', { token });
        if (response.ok) {
          enterRoom(response.data);
          return true;
        }
        if (response.error !== 'RATE_LIMITED') saveSeatToken(null);
      } catch (error) {
        reportError('online: resume', error);
      }
      return false;
    },

    watch: async (code) => {
      set({ watched: null });
      const watching = await request<{ room: RoomView }>((connection) =>
        connection.timeout(REQUEST_TIMEOUT_MS).emitWithAck('room:watch', { code }),
      );
      if (watching)
        set({ room: watching.room, phase: 'watching', error: null, closedReason: null });
    },

    liveRooms: async () => {
      const connection = client.connect();
      try {
        const response = await connection.timeout(LIVE_ROOMS_TIMEOUT_MS).emitWithAck('rooms:live');
        return response.ok ? response.data : [];
      } catch (error) {
        if (connection === client.current()) reportError('online: live rooms', error);
        return [];
      }
    },
  };
});
