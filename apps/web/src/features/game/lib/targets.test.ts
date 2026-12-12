import {
  getLegalActions,
  scenario,
  type CardInstanceId,
  type GameAction,
  type GameState,
} from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import { cardKey, optionsFor, targetKey, targetsOf } from './targets';

const MYSTERIOUS_ELF = 0;
const DECOY = 1;
const BITING_FROST = 2;
const COMMANDERS_HORN = 5;
const REDANIAN_FOOT_SOLDIER = 42;

const instanceOf = (state: GameState, defId: number): CardInstanceId => {
  const card = Object.values(state.cards).find((candidate) => candidate.defId === defId);
  if (!card) throw new Error(`Card ${defId} is not in the match`);
  return card.id;
};

const targetsFor = (state: GameState, defId: number) => {
  const selected = instanceOf(state, defId);
  const options = optionsFor(state, 'p1', selected, getLegalActions(state, 'p1'));
  return { options, targets: targetsOf(options) };
};

describe('optionsFor and targetsOf', () => {
  it('targets the row of a unit', () => {
    const state = scenario({ p1: { hand: [REDANIAN_FOOT_SOLDIER] } });
    const { options, targets } = targetsFor(state, REDANIAN_FOOT_SOLDIER);
    expect(options.map((option) => option.key)).toEqual([targetKey('p1', 'close')]);
    expect([...targets.rows]).toEqual([targetKey('p1', 'close')]);
    expect(targets.free).toBeNull();
  });

  it("targets the opponent's row for a spy", () => {
    const state = scenario({ p1: { hand: [MYSTERIOUS_ELF] } });
    const { targets } = targetsFor(state, MYSTERIOUS_ELF);
    expect([...targets.rows]).toEqual([targetKey('p2', 'close')]);
  });

  it('targets the special slots of every row for a horn', () => {
    const state = scenario({ p1: { hand: [COMMANDERS_HORN] } });
    const { targets } = targetsFor(state, COMMANDERS_HORN);
    expect([...targets.specials].sort()).toEqual(
      [targetKey('p1', 'close'), targetKey('p1', 'ranged'), targetKey('p1', 'siege')].sort(),
    );
    expect(targets.rows.size).toBe(0);
  });

  it('targets the units a decoy can swap', () => {
    const state = scenario({ p1: { hand: [DECOY], close: [REDANIAN_FOOT_SOLDIER] } });
    const unit = instanceOf(state, REDANIAN_FOOT_SOLDIER);
    const { options, targets } = targetsFor(state, DECOY);
    expect(options.map((option) => option.key)).toEqual([cardKey(unit)]);
    expect([...targets.cards]).toEqual([unit]);
  });

  it('plays weather without a target', () => {
    const state = scenario({ p1: { hand: [BITING_FROST] } });
    const { options, targets } = targetsFor(state, BITING_FROST);
    expect(options.map((option) => option.key)).toEqual(['free']);
    expect(targets.free).toMatchObject({ type: 'PLAY_CARD', player: 'p1' });
  });

  it('offers the leader only while it can be used', () => {
    const state = scenario({});
    const leader = state.players.p1.leader;
    const activate: GameAction = { type: 'ACTIVATE_LEADER', player: 'p1' };
    const options = optionsFor(state, 'p1', leader, [activate]);
    expect(options).toEqual([{ action: activate, key: 'leader', special: false }]);
    expect(optionsFor(state, 'p1', leader, [])).toEqual([]);
  });
});
