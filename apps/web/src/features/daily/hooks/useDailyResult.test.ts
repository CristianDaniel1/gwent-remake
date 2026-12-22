import type { GameAction, GameState } from '@gwent/engine';
import { dailyChallenge, dailyScore } from '@gwent/shared';
import { waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { playBotMatch } from '@/test/match';
import { mockSignedIn } from '@/test/account';
import { apiServer, http, HttpResponse } from '@/test/msw';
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
    const played = playBotMatch({ seed, decks, mutators, botSeed });
    if (played.state.result === winner) return played;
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
    expect(useDailyProgressStore.getState().winDates).toEqual([DATE]);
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

  it('sends a win to the ranking once when the player is signed in', async () => {
    const { state, actions } = playDaily('p1');
    let sent = 0;
    mockSignedIn();
    apiServer.use(
      http.post('*/api/daily/:date/entries', () => {
        sent += 1;
        return HttpResponse.json({ date: DATE, entries: [] });
      }),
    );
    const origin = {};
    const { result, rerender } = renderResult(state, actions, origin);
    await waitFor(() => expect(result.current.status).toBe('saved'));
    rerender();
    expect(sent).toBe(1);
  });

  it('records nothing while the match is being played', () => {
    const { result } = renderHookWithProviders(() => useDailyResult({ date: DATE, attempt: null }));
    expect(result.current).toEqual({ score: null, status: 'idle', achievements: [] });
    expect(useDailyProgressStore.getState().progress).toBeNull();
  });
});
