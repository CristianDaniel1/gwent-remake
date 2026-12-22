import {
  createGame,
  getLegalActions,
  PREMADE_DECKS,
  randomFrom,
  type DeckList,
} from '@gwent/engine';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { thinkBotMove } from './think';

const { state } = createGame({
  seed: 1,
  decks: { p1: PREMADE_DECKS[0] as DeckList, p2: PREMADE_DECKS[2] as DeckList },
});

class BrokenWorker {
  onerror?: (event: ErrorEvent) => void;
  terminate = vi.fn();
  postMessage() {
    queueMicrotask(() => this.onerror?.(new ErrorEvent('error', { message: 'worker crashed' })));
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('thinkBotMove', () => {
  it('thinks on the main thread when the worker of the hard bot crashes', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.stubGlobal('Worker', BrokenWorker);

    const action = await thinkBotMove('hard', state, 'p2', randomFrom({ state: 1 }));
    expect(getLegalActions(state, 'p2')).toContainEqual(action);
  });
});
