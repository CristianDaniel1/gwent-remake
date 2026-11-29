import type { MatchSummary } from '@gwent/shared';
import { describe, expect, it } from 'vitest';
import { historyCounts, roundsFromSide } from './history';

const match = (overrides: Partial<MatchSummary> = {}): MatchSummary => ({
  id: '33333333-3333-4333-8333-333333333333',
  mode: 'bot',
  side: 'p2',
  faction: 'realms',
  opponent: 'monsters',
  opponentName: null,
  mutators: [],
  result: 'win',
  rounds: [
    { round: 1, winner: 'p2', scores: { p1: 40, p2: 50 } },
    { round: 2, winner: 'p1', scores: { p1: 30, p2: 20 } },
    { round: 3, winner: null, scores: { p1: 10, p2: 10 } },
  ],
  createdAt: '2026-01-01T12:00:00.000Z',
  ...overrides,
});

describe('roundsFromSide', () => {
  it("puts the profile's score first and marks who won each round", () => {
    expect(roundsFromSide(match())).toEqual([
      { round: 1, you: 50, opponent: 40, outcome: 'win' },
      { round: 2, you: 20, opponent: 30, outcome: 'loss' },
      { round: 3, you: 10, opponent: 10, outcome: 'draw' },
    ]);
  });
});

describe('historyCounts', () => {
  it('counts the matches of each result', () => {
    const matches = [match(), match({ result: 'loss' }), match({ result: 'win' })];
    expect(historyCounts(matches)).toEqual({ all: 3, win: 2, loss: 1, draw: 0 });
  });
});
