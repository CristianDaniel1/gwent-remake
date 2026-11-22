import { describe, expect, it } from 'vitest';
import { STARTER_COLLECTION } from '../collection/collection';
import { allCardDefs, findCardDef } from '../data/catalog';
import { PREMADE_DECKS } from '../data/premade';
import { scenario } from '../core/scenario';
import { chooseAiAction } from '../ai';
import { randomFrom } from '../core/rng';
import type { GameAction } from '../model/actions';
import type { GameEvent } from '../model/events';
import { PLAYER_IDS } from '../model/ids';
import { act } from '../testing/builders';
import { cardOf } from '../testing/scenario';
import {
  ACHIEVEMENTS,
  achievementProgress,
  BIG_ROUND_POINTS,
  CRUSHING_MARGIN,
  findAchievement,
  SPY_MASTER_SPIES,
  VETERAN_WINS,
} from './achievements';
import { matchFacts, replayMatch, type MatchFacts } from './facts';

const DIJKSTRA = 47;

const facts = (overrides: Partial<MatchFacts> = {}): MatchFacts => ({
  origin: 'bot',
  faction: 'realms',
  opponent: 'monsters',
  result: 'win',
  rounds: [
    { own: 40, opponent: 30, result: 'win' },
    { own: 35, opponent: 20, result: 'win' },
  ],
  leaderUsed: true,
  mutators: [],
  spiesPlayed: 0,
  cardsPlayed: [],
  ...overrides,
});

const unlocked = (matches: MatchFacts[]) =>
  achievementProgress(matches)
    .filter((achievement) => achievement.unlocked)
    .map((achievement) => achievement.id);

const comeback: MatchFacts['rounds'] = [
  { own: 20, opponent: 30, result: 'loss' },
  { own: 40, opponent: 30, result: 'win' },
  { own: 40, opponent: 30, result: 'win' },
];

describe('achievement rewards', () => {
  const rewards = ACHIEVEMENTS.flatMap((achievement) =>
    achievement.reward === undefined ? [] : [achievement],
  );

  it('give every leader that no premade deck starts with, once each', () => {
    const lockedLeaders = allCardDefs()
      .filter((def) => def.type === 'leader' && def.count > 0 && !STARTER_COLLECTION.has(def.id))
      .map((def) => def.id);
    expect(rewards.map((achievement) => achievement.reward).sort()).toEqual(lockedLeaders.sort());
  });

  it.each(rewards.map((achievement) => [achievement.id, achievement] as const))(
    '%s gives a leader of its own faction',
    (_, achievement) => {
      const leader = findCardDef(achievement.reward ?? -1);
      expect(leader?.type).toBe('leader');
      expect(leader?.faction).toBe(achievement.faction);
    },
  );

  it('have unique ids', () => {
    const ids = ACHIEVEMENTS.map((achievement) => achievement.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('achievement progress', () => {
  it('unlocks nothing without matches', () => {
    expect(unlocked([])).toEqual([]);
  });

  it('never goes past the goal', () => {
    const progress = achievementProgress(Array.from({ length: 9 }, () => facts()));
    expect(progress.find((achievement) => achievement.id === 'realms-veteran')).toEqual({
      id: 'realms-veteran',
      progress: VETERAN_WINS,
      goal: VETERAN_WINS,
      unlocked: true,
    });
  });

  it('counts wins with a faction for its veteran achievement', () => {
    const wins = Array.from({ length: VETERAN_WINS - 1 }, () => facts({ faction: 'skellige' }));
    const losses = [facts({ faction: 'monsters', result: 'loss' })];
    const monsterWins = Array.from({ length: VETERAN_WINS - 1 }, () =>
      facts({ faction: 'monsters' }),
    );
    expect(unlocked([...wins, ...losses, ...monsterWins])).not.toContain('monsters-veteran');
    expect(unlocked([...monsterWins, facts({ faction: 'monsters' })])).toContain(
      'monsters-veteran',
    );
  });

  it('needs a win with every faction for every-faction', () => {
    const factions = ['realms', 'nilfgaard', 'monsters', 'scoiatael'] as const;
    const matches = factions.map((faction) => facts({ faction }));
    expect(unlocked(matches)).not.toContain('every-faction');
    expect(unlocked([...matches, facts({ faction: 'skellige' })])).toContain('every-faction');
  });

  it.each([
    ['online-win', facts({ origin: 'online' })],
    ['daily-win', facts({ origin: 'daily' })],
    ['realms-flawless', facts()],
    [
      'realms-big-round',
      facts({ rounds: [{ own: BIG_ROUND_POINTS, opponent: 10, result: 'win' }] }),
    ],
    ['realms-no-leader', facts({ leaderUsed: false })],
    ['nilfgaard-spies', facts({ faction: 'nilfgaard', spiesPlayed: SPY_MASTER_SPIES })],
    ['nilfgaard-comeback', facts({ faction: 'nilfgaard', rounds: comeback })],
    [
      'monsters-crushing',
      facts({
        faction: 'monsters',
        rounds: [{ own: CRUSHING_MARGIN + 10, opponent: 10, result: 'win' }],
      }),
    ],
    ['scoiatael-comeback', facts({ faction: 'scoiatael', rounds: comeback })],
    ['scoiatael-no-leader', facts({ faction: 'scoiatael', leaderUsed: false })],
  ])('unlocks %s with one fitting win', (id, match) => {
    expect(unlocked([match])).toContain(id);
  });

  it.each([
    ['realms-flawless', facts({ rounds: comeback })],
    ['realms-big-round', facts({ rounds: [{ own: 120, opponent: 130, result: 'loss' }] })],
    ['realms-no-leader', facts({ leaderUsed: false, result: 'loss' })],
    ['nilfgaard-spies', facts({ faction: 'nilfgaard', spiesPlayed: SPY_MASTER_SPIES - 1 })],
    ['scoiatael-no-leader', facts({ faction: 'realms', leaderUsed: false })],
    ['realms-no-leader', facts({ leaderUsed: false, mutators: ['noLeaders'] })],
  ])('does not unlock %s with a match that misses it', (id, match) => {
    expect(unlocked([match])).not.toContain(id);
  });

  it('finds an achievement by id', () => {
    expect(findAchievement('first-win')?.goal).toBe(1);
    expect(findAchievement('missing')).toBeUndefined();
  });
});

describe('match facts', () => {
  it('reads the cards, the spies and the result from the events', () => {
    let state = scenario({
      round: 3,
      p1: { faction: 'realms', hand: [DIJKSTRA], health: 1 },
      p2: { faction: 'monsters', health: 1, passed: true },
    });
    const spy = cardOf(state, DIJKSTRA);
    const update = act(state, { type: 'PLAY_CARD', player: 'p1', cardId: spy });
    state = update.state;
    const events: GameEvent[] = update.events;
    expect(state.phase).toBe('gameOver');
    expect(matchFacts({ state, events }, 'p1', 'online')).toMatchObject({
      origin: 'online',
      faction: 'realms',
      opponent: 'monsters',
      result: 'loss',
      leaderUsed: false,
      spiesPlayed: 1,
      cardsPlayed: [[DIJKSTRA, 1]],
    });
  });

  it('rejects a match that did not finish', () => {
    const state = scenario({});
    expect(() => matchFacts({ state, events: [] }, 'p1', 'bot')).toThrow('did not finish');
  });

  it('matches the replayed history of a whole bot match', () => {
    const decks = { p1: PREMADE_DECKS[0], p2: PREMADE_DECKS[2] };
    if (!decks.p1 || !decks.p2) throw new Error('missing premade decks');
    const options = { seed: 7, decks: { p1: decks.p1, p2: decks.p2 } };
    const random = randomFrom({ state: 7 });
    let { state } = replayMatch(options, []);
    const actions: GameAction[] = [];
    while (state.phase !== 'gameOver') {
      const action = PLAYER_IDS.map((player) => chooseAiAction(state, player, random)).find(
        Boolean,
      );
      if (!action) throw new Error('nobody can act');
      state = act(state, action).state;
      actions.push(action);
    }
    const replayed = replayMatch(options, actions);
    const p1 = matchFacts(replayed, 'p1', 'bot');
    const p2 = matchFacts(replayed, 'p2', 'bot');
    expect(p1.rounds).toHaveLength(state.roundHistory.length);
    expect(p1.rounds.map((round) => round.own)).toEqual(p2.rounds.map((round) => round.opponent));
    const plays = actions.filter((action) => action.type === 'PLAY_CARD' && action.player === 'p1');
    const counted = p1.cardsPlayed.reduce((total, [, times]) => total + times, 0);
    expect(counted).toBe(plays.length);
  });

  it('rejects an illegal action while replaying', () => {
    const deck = PREMADE_DECKS[0];
    if (!deck) throw new Error('missing premade deck');
    expect(() =>
      replayMatch({ seed: 1, decks: { p1: deck, p2: deck } }, [{ type: 'PASS', player: 'p1' }]),
    ).toThrow('Illegal action at position 0');
  });
});
