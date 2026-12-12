import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createSocketClient } from './socket-client';

const { io } = vi.hoisted(() => ({
  io: vi.fn(() => ({ disconnect: vi.fn() })),
}));
vi.mock('socket.io-client', () => ({ io }));

describe('createSocketClient', () => {
  beforeEach(() => io.mockClear());

  it('opens one connection and registers the listeners on it', () => {
    const onConnect = vi.fn();
    const client = createSocketClient({ onConnect });
    expect(client.current()).toBeNull();

    const socket = client.connect();
    expect(client.connect()).toBe(socket);
    expect(io).toHaveBeenCalledTimes(1);
    expect(onConnect).toHaveBeenCalledExactlyOnceWith(socket);
  });

  it('closes the connection only when another account signs in', () => {
    const client = createSocketClient({ onConnect: vi.fn() });
    client.setAccount('anonymous');
    const socket = client.connect();

    client.disconnectIfAccountChanged();
    expect(client.current()).toBe(socket);

    client.setAccount('profile-1');
    client.disconnectIfAccountChanged();
    expect(socket.disconnect).toHaveBeenCalled();
    expect(client.current()).toBeNull();
    expect(client.connect()).not.toBe(socket);
  });
});
