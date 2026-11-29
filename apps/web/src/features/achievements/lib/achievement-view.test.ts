import { describe, expect, it } from 'vitest';
import {
  achievementShelves,
  matchesFilter,
  toAchievementView,
  unlockedCount,
  winRate,
} from './achievement-view';

describe('toAchievementView', () => {
  it('adds the faction and the leader of a rewarded achievement', () => {
    expect(toAchievementView({ id: 'realms-veteran', progress: 2, goal: 5 })).toEqual({
      id: 'realms-veteran',
      progress: 2,
      goal: 5,
      faction: 'realms',
      reward: 22,
    });
  });

  it('keeps an achievement without faction or reward as it is', () => {
    expect(toAchievementView({ id: 'first-win', progress: 0, goal: 1 })).toEqual({
      id: 'first-win',
      progress: 0,
      goal: 1,
    });
  });
});

describe('unlockedCount', () => {
  it('counts the achievements with an unlock date', () => {
    const unlockedAt = '2026-11-22T10:00:00.000Z';
    expect(
      unlockedCount([
        { id: 'first-win', progress: 1, goal: 1, unlockedAt },
        { id: 'online-win', progress: 0, goal: 1 },
      ]),
    ).toEqual({ unlocked: 1, total: 2 });
  });
});

describe('winRate', () => {
  it.each([
    [0, 0, 0],
    [1, 3, 33],
    [2, 2, 100],
  ])('gives %i wins of %i matches a rate of %i%%', (wins, played, rate) => {
    expect(winRate(wins, played)).toBe(rate);
  });
});

describe('matchesFilter', () => {
  const unlocked = {
    id: 'first-win',
    progress: 1,
    goal: 1,
    unlockedAt: '2026-11-22T10:00:00.000Z',
  };
  const locked = { id: 'online-win', progress: 0, goal: 1 };

  it.each([
    ['all', true, true],
    ['unlocked', true, false],
    ['locked', false, true],
  ] as const)('with %s keeps unlocked: %s, locked: %s', (filter, keepsUnlocked, keepsLocked) => {
    expect(matchesFilter(unlocked, filter)).toBe(keepsUnlocked);
    expect(matchesFilter(locked, filter)).toBe(keepsLocked);
  });
});

describe('achievementShelves', () => {
  it('puts the general achievements first and skips factions without achievements', () => {
    const shelves = achievementShelves([
      { id: 'realms-veteran', progress: 0, goal: 5, faction: 'realms' },
      { id: 'first-win', progress: 0, goal: 1 },
    ]);
    expect(shelves.map((shelf) => shelf.group)).toEqual(['general', 'realms']);
  });
});
