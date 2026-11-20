import { describe, expect, it } from 'vitest';
import { scenario, ScenarioSpecSchema } from './scenario';

describe('scenario', () => {
  it('starts with a player who already passed', () => {
    const state = scenario({ p2: { passed: true } });
    expect(state.players.p2.passed).toBe(true);
    expect(state.players.p1.passed).toBe(false);
  });

  it('uses the given seed for the random streams', () => {
    expect(scenario({ seed: 5 }).rng).toEqual(scenario({ seed: 5 }).rng);
    expect(scenario({ seed: 5 }).rng).not.toEqual(scenario({ seed: 6 }).rng);
  });
});

describe('ScenarioSpecSchema', () => {
  it('accepts a position with cards in every zone', () => {
    const spec = {
      p1: { hand: [5], close: [46], grave: [13], special: { close: 5 } },
      weather: [2],
    };
    expect(ScenarioSpecSchema.safeParse(spec).success).toBe(true);
  });

  it.each([[{ p1: { hand: [9999] } }], [{ p1: { health: 3 } }], [{ current: 'p3' }]])(
    'rejects %j',
    (spec) => {
      expect(ScenarioSpecSchema.safeParse(spec).success).toBe(false);
    },
  );
});
