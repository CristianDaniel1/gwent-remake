import { createGame, type CardInstanceId, type GameEvent } from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import { TEST_DECKS } from '@/test/decks';
import { ABILITY_ANIMATION_MS, LANDING_MS } from '../constants/timings';
import { STILL_MOVE_PLAN } from '../data/move-plan';
import { planMove, settleDelay } from './move-plan';

const { state } = createGame({ seed: 1, decks: TEST_DECKS });
const [played] = state.players.p2.hand as [CardInstanceId];
const opponentPlays: GameEvent[] = [{ type: 'CARD_PLAYED', player: 'p2', cardId: played }];

describe('planMove', () => {
  it("puts the opponent's card in the spotlight", () => {
    expect(planMove(opponentPlays, state, state, 'p1', false).spotlight).toBe(played);
    expect(planMove(opponentPlays, state, state, 'p2', false).spotlight).toBeNull();
  });

  it('shows nothing when the person prefers reduced motion', () => {
    expect(planMove(opponentPlays, state, state, 'p1', true)).toBe(STILL_MOVE_PLAN);
  });
});

describe('settleDelay', () => {
  it('waits for the card to land, and longer when an ability is animated', () => {
    expect(settleDelay(opponentPlays, false, false)).toBe(LANDING_MS);
    expect(settleDelay(opponentPlays, true, false)).toBe(LANDING_MS + ABILITY_ANIMATION_MS);
  });

  it('does not wait without a card played or with reduced motion', () => {
    expect(settleDelay([{ type: 'TURN_STARTED', player: 'p1' }], true, false)).toBe(0);
    expect(settleDelay(opponentPlays, true, true)).toBe(0);
  });
});
