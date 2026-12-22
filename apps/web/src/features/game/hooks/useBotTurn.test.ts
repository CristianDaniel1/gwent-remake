import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TEST_DECKS } from '@/test/decks';
import { thinkBotMove } from '../bot/think';
import { BOT_DELAY_MS } from '../constants/bot';
import { useGameStore } from '../store/game.store';
import { useBotTurn } from './useBotTurn';

vi.mock('../bot/think', () => ({ thinkBotMove: vi.fn() }));

const botActions = () => {
  const match = useGameStore.getState().match;
  if (match?.mode !== 'local') return [];
  return match.actions.filter((action) => action.player === match.opponent);
};

beforeEach(() => {
  vi.useFakeTimers();
  useGameStore.getState().startMatch({ seed: 1, decks: TEST_DECKS });
  useGameStore.setState({ notices: [], settling: false });
});

afterEach(() => {
  useGameStore.getState().leave();
  vi.useRealTimers();
});

describe('useBotTurn', () => {
  it('still plays a legal move when the bot fails to think', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(thinkBotMove).mockRejectedValueOnce(new Error('broken bot')).mockResolvedValue(null);
    renderHook(() => useBotTurn());

    await act(() => vi.advanceTimersByTimeAsync(BOT_DELAY_MS));
    expect(botActions()).toHaveLength(1);
  });
});
