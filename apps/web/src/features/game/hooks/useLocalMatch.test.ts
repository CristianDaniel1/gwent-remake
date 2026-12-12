import { PREMADE_DECKS, type DeckList } from '@gwent/engine';
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useGameStore } from '../store/game.store';
import { useLocalMatch } from './useLocalMatch';

const decks = { p1: PREMADE_DECKS[0] as DeckList, p2: PREMADE_DECKS[1] as DeckList };
const startWithSeed = (seed: number) => () => useGameStore.getState().startMatch({ seed, decks });
const seedOfMatch = () => {
  const match = useGameStore.getState().match;
  return match?.mode === 'local' && match.origin.kind === 'setup' ? match.origin.setup.seed : null;
};

interface HookProps {
  start: () => void;
  restartKey: number;
}

const renderLocalMatch = (initialProps: HookProps) =>
  renderHook((props: HookProps) => useLocalMatch(props), { initialProps });

describe('useLocalMatch', () => {
  afterEach(() => useGameStore.getState().leave());

  it('starts the match once when the page opens', () => {
    const start = vi.fn(startWithSeed(1));
    const { result } = renderLocalMatch({ start, restartKey: 1 });
    expect(start).toHaveBeenCalledTimes(1);
    expect(result.current.match?.mode).toBe('local');
    expect(seedOfMatch()).toBe(1);
  });

  it('restarts only when the restart key changes', () => {
    const { rerender } = renderLocalMatch({ start: startWithSeed(1), restartKey: 1 });

    rerender({ start: startWithSeed(2), restartKey: 1 });
    expect(seedOfMatch()).toBe(1);

    rerender({ start: startWithSeed(3), restartKey: 2 });
    expect(seedOfMatch()).toBe(3);
  });

  it('plays again with the latest start, or with another one', () => {
    const { result, rerender } = renderLocalMatch({ start: startWithSeed(1), restartKey: 1 });
    rerender({ start: startWithSeed(2), restartKey: 1 });

    act(() => result.current.restart());
    expect(seedOfMatch()).toBe(2);

    act(() => result.current.restart(startWithSeed(9)));
    expect(seedOfMatch()).toBe(9);
  });

  it('clears the match when the page closes', () => {
    const { unmount } = renderLocalMatch({ start: startWithSeed(1), restartKey: 1 });
    unmount();
    expect(useGameStore.getState().match).toBeNull();
  });
});
