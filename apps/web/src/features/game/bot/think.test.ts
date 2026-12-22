import { createGame, getLegalActions, randomFrom } from '@gwent/engine';
import { describe, expect, it, vi } from 'vitest';
import { TEST_DECKS } from '@/test/decks';
import { thinkBotMove } from './think';

const { state } = createGame({
  seed: 1,
  decks: TEST_DECKS,
});

class BrokenWorker {
  onerror?: (event: ErrorEvent) => void;
  terminate = vi.fn();
  postMessage() {
    queueMicrotask(() => this.onerror?.(new ErrorEvent('error', { message: 'worker crashed' })));
  }
}

describe('thinkBotMove', () => {
  it('thinks on the main thread when the worker of the hard bot crashes', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.stubGlobal('Worker', BrokenWorker);

    const action = await thinkBotMove('hard', state, 'p2', randomFrom({ state: 1 }));
    expect(getLegalActions(state, 'p2')).toContainEqual(action);
  });
});
