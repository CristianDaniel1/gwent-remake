import { describe, expect, it } from 'vitest';
import { scenario } from '../core/scenario';
import { randomFrom } from '../core/rng';
import { cardOf } from '../testing/scenario';
import { planTurn } from './turn';
import { moveKind, personalWeight } from './personality';

const DIJKSTRA = 47;
const RAIN = 11;
const FOOT_SOLDIER = 27;

describe('moveKind', () => {
  const state = scenario({ p1: { hand: [DIJKSTRA, RAIN, FOOT_SOLDIER] } });

  it.each([
    [DIJKSTRA, 'spy'],
    [RAIN, 'weather'],
    [FOOT_SOLDIER, 'unit'],
  ])('tells card %i is a %s move', (defId, kind) => {
    const action = {
      type: 'PLAY_CARD' as const,
      player: 'p1' as const,
      cardId: cardOf(state, defId),
    };
    expect(moveKind(state, action)).toBe(kind);
  });

  it('tells passing and the leader apart', () => {
    expect(moveKind(state, { type: 'PASS', player: 'p1' })).toBe('pass');
    expect(moveKind(state, { type: 'ACTIVATE_LEADER', player: 'p1' })).toBe('leader');
  });
});

describe('personalWeight', () => {
  const state = scenario({});

  it('multiplies the weight of the kinds the personality names and keeps the others', () => {
    const pass = { type: 'PASS' as const, player: 'p1' as const };
    expect(personalWeight(state, pass, 10, { pass: 2.5 })).toBe(25);
    expect(personalWeight(state, pass, 10, { spy: 3 })).toBe(10);
  });
});

describe('planTurn with a personality', () => {
  it('never plays a kind of move whose weight is zeroed', () => {
    const state = scenario({ p1: { hand: [DIJKSTRA, FOOT_SOLDIER] } });
    for (let seed = 0; seed < 30; seed++) {
      const action = planTurn(state, 'p1', randomFrom({ state: seed }), { spy: 0, pass: 0 });
      expect(action).toMatchObject({ type: 'PLAY_CARD', cardId: cardOf(state, FOOT_SOLDIER) });
    }
  });
});
