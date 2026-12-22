import { PREMADE_DECKS, type DeckList } from '@gwent/engine';
import type { JoinedRoom, RoomView } from '@gwent/shared';
import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SEAT_TOKEN_KEY } from '../constants/online';
import { useOnlineStore } from './online.store';

type Listener = (...args: unknown[]) => void;

const { fakeSocket } = vi.hoisted(() => {
  const listeners = new Map<string, Listener>();
  const managerListeners = new Map<string, Listener>();
  const acks = new Map<string, unknown>();
  const emitWithAck = vi.fn(async (event: string) => acks.get(event));
  return {
    fakeSocket: {
      listeners,
      managerListeners,
      acks,
      emitWithAck,
      on: (event: string, listener: Listener) => listeners.set(event, listener),
      io: { on: (event: string, listener: Listener) => managerListeners.set(event, listener) },
      emit: vi.fn(),
      timeout: () => ({ emitWithAck }),
      disconnect: vi.fn(),
    },
  };
});
vi.mock('socket.io-client', () => ({ io: () => fakeSocket }));

const deck = PREMADE_DECKS[0] as DeckList;

const room = (overrides: Partial<RoomView> = {}): RoomView => ({
  code: 'ABCDE',
  you: 'p1',
  status: 'waiting',
  seats: { p1: { name: 'Ciri', connected: true, wantsRematch: false }, p2: null },
  spectators: 0,
  mutators: [],
  cardMode: 'free',
  ...overrides,
});

const joined = (view: RoomView = room()): JoinedRoom => ({ token: 'seat-token', room: view });

describe('useOnlineStore', () => {
  beforeEach(() => {
    fakeSocket.acks.clear();
    fakeSocket.emitWithAck.mockClear();
  });
  afterEach(() => {
    act(() => useOnlineStore.getState().leave());
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('creates a room, keeps the seat and waits for the opponent', async () => {
    fakeSocket.acks.set('room:create', { ok: true, data: joined() });
    await act(() =>
      useOnlineStore.getState().createRoom({ name: 'Ciri', deck, mutators: ['noLeaders'] }),
    );

    expect(fakeSocket.emitWithAck).toHaveBeenCalledWith('room:create', {
      name: 'Ciri',
      deck,
      mutators: ['noLeaders'],
      cardMode: 'free',
    });
    expect(useOnlineStore.getState()).toMatchObject({ phase: 'waiting', error: null });
    expect(sessionStorage.getItem(SEAT_TOKEN_KEY)).toBe('seat-token');
  });

  it('shows the error the server answered with', async () => {
    fakeSocket.acks.set('room:join', { ok: false, error: 'ROOM_FULL' });
    await act(() => useOnlineStore.getState().joinRoom({ code: 'ABCDE', name: 'Ciri', deck }));
    expect(useOnlineStore.getState()).toMatchObject({ phase: 'idle', error: 'ROOM_FULL' });
  });

  it('follows the room as it starts and closes', async () => {
    fakeSocket.acks.set('room:create', { ok: true, data: joined() });
    await act(() => useOnlineStore.getState().createRoom({ name: 'Ciri', deck }));

    act(() => fakeSocket.listeners.get('room:update')?.(room({ status: 'playing' })));
    expect(useOnlineStore.getState().phase).toBe('playing');

    act(() => fakeSocket.listeners.get('room:closed')?.('opponentLeft'));
    expect(useOnlineStore.getState()).toMatchObject({
      phase: 'closed',
      closedReason: 'opponentLeft',
    });
    expect(sessionStorage.getItem(SEAT_TOKEN_KEY)).toBeNull();
  });

  it('takes the seat back after reconnecting', async () => {
    fakeSocket.acks.set('room:create', { ok: true, data: joined() });
    await act(() => useOnlineStore.getState().createRoom({ name: 'Ciri', deck }));
    fakeSocket.acks.set('session:resume', {
      ok: true,
      data: joined(room({ status: 'playing' })),
    });

    await act(async () => fakeSocket.managerListeners.get('reconnect')?.());
    expect(fakeSocket.emitWithAck).toHaveBeenCalledWith('session:resume', { token: 'seat-token' });
    expect(useOnlineStore.getState().phase).toBe('playing');
  });

  it('keeps the saved seat when the server does not answer in time', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    sessionStorage.setItem(SEAT_TOKEN_KEY, 'seat-token');
    fakeSocket.emitWithAck.mockRejectedValueOnce(new Error('operation has timed out'));

    await expect(useOnlineStore.getState().resume()).resolves.toBe(false);
    expect(sessionStorage.getItem(SEAT_TOKEN_KEY)).toBe('seat-token');
  });

  it.each([
    ['forgets', 'SESSION_NOT_FOUND', null],
    ['keeps', 'RATE_LIMITED', 'seat-token'],
  ])('%s the saved seat when the server answers %s', async (_, error, savedToken) => {
    sessionStorage.setItem(SEAT_TOKEN_KEY, 'seat-token');
    fakeSocket.acks.set('session:resume', { ok: false, error });

    await expect(useOnlineStore.getState().resume()).resolves.toBe(false);
    expect(sessionStorage.getItem(SEAT_TOKEN_KEY)).toBe(savedToken);
  });
});
