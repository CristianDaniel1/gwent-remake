import {
  applyAction,
  chooseAiAction,
  createGame,
  PLAYER_IDS,
  randomFrom,
  type GameAction,
  type GameState,
} from '@gwent/engine';
import { dailyChallenge, dailyScore } from '@gwent/shared';
import { waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderHookWithProviders } from '@/test/render';
import { useDailyProgressStore } from '../store/daily-progress.store';
import { useDailyResult } from './useDailyResult';

const DATE = '2026-11-19';
const initial = useDailyProgressStore.getState();
afterEach(() => useDailyProgressStore.setState(initial, true));

/**
 * Plays the challenge of the day with the bot on both sides until p1 gets the wanted result.
 *
 * @param winner - Wanted winner.
 * @returns The final state and every action.
 */
const playDaily = (winner: 'p1' | 'p2') => {
  const { seed, decks, mutators } = dailyChallenge(DATE);
  for (let botSeed = 1; botSeed < 100; botSeed++) {
    let { state } = createGame({ seed, decks, mutators });
    const random = randomFrom({ state: botSeed });
    const actions: GameAction[] = [];
    while (state.phase !== 'gameOver') {
      const action = PLAYER_IDS.map((player) => chooseAiAction(state, player, random)).find(
        Boolean,
      );
      if (!action) throw new Error('nobody can act');
      const result = applyAction(state, action);
      if (!result.ok) throw new Error(result.error.code);
      state = result.state;
      actions.push(action);
    }
    if (state.result === winner) return { state, actions };
  }
  throw new Error(`no ${winner} win found`);
};

const renderResult = (state: GameState, actions: GameAction[], origin: object) =>
  renderHookWithProviders(() =>
    useDailyResult({ date: DATE, attempt: { origin, state, actions } }),
  );

describe('useDailyResult', () => {
  it('records a won attempt with its margin', async () => {
    const { state, actions } = playDaily('p1');
    const { result } = renderResult(state, actions, {});
    expect(result.current.score).toBe(dailyScore(state));
    await waitFor(() =>
      expect(useDailyProgressStore.getState().progress).toEqual({
        date: DATE,
        attempts: 1,
        bestScore: dailyScore(state),
      }),
    );
  });

  it('records a lost attempt without a margin and keeps it out of the ranking', async () => {
    const { state, actions } = playDaily('p2');
    const { result } = renderResult(state, actions, {});
    expect(result.current.status).toBe('lost');
    await waitFor(() => expect(useDailyProgressStore.getState().progress?.bestScore).toBeNull());
  });

  it('records each attempt once, even when rendered again', async () => {
    const { state, actions } = playDaily('p1');
    const attempt = {};
    const { rerender } = renderResult(state, actions, attempt);
    rerender();
    renderResult(state, actions, attempt);
    await waitFor(() => expect(useDailyProgressStore.getState().progress?.attempts).toBe(1));
  });

  it('records nothing while the match is being played', () => {
    const { result } = renderHookWithProviders(() => useDailyResult({ date: DATE, attempt: null }));
    expect(result.current).toEqual({ score: null, status: 'idle' });
    expect(useDailyProgressStore.getState().progress).toBeNull();
  });
});
