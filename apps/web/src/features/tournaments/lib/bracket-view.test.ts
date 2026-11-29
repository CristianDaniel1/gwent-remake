import { TOURNAMENT_NO_SHOW_MS, type TournamentMatch } from '@gwent/shared';
import { describe, expect, it } from 'vitest';
import { canClaimWalkover, eliminatedIds, roundNameKey, roundsOf } from './bracket-view';

const READY_AT = '2026-11-22T12:00:00.000Z';
const A = { id: '11111111-1111-4111-8111-111111111111', name: 'Vesemir' };
const B = { id: '22222222-2222-4222-8222-222222222222', name: 'Lambert' };

const match = (overrides: Partial<TournamentMatch> = {}): TournamentMatch => ({
  id: '44444444-4444-4444-8444-444444444444',
  round: 1,
  slot: 0,
  status: 'ready',
  playerA: A,
  playerB: B,
  readyAt: READY_AT,
  arrived: { a: true, b: false },
  ...overrides,
});

describe('roundsOf', () => {
  it('groups the matches by round, sorted by slot', () => {
    const rounds = roundsOf([
      match({ round: 2, slot: 0 }),
      match({ round: 1, slot: 1 }),
      match({ round: 1, slot: 0 }),
    ]);
    expect(rounds.map((round) => round.map((entry) => entry.slot))).toEqual([[0, 1], [0]]);
  });
});

describe('roundNameKey', () => {
  it.each([
    [3, 3, 'tournaments.final'],
    [2, 3, 'tournaments.semifinal'],
    [1, 3, 'tournaments.round'],
  ])('names round %i of %i', (round, total, key) => {
    expect(roundNameKey(round, total)).toBe(key);
  });
});

describe('canClaimWalkover', () => {
  const deadline = Date.parse(READY_AT) + TOURNAMENT_NO_SHOW_MS;

  it('lets a player who came claim the match once the waiting time is over', () => {
    expect(canClaimWalkover(match(), A.id, deadline)).toBe(true);
    expect(canClaimWalkover(match(), A.id, deadline - 1)).toBe(false);
  });

  it('refuses the claim to a player who did not come or whose opponent came', () => {
    expect(canClaimWalkover(match(), B.id, deadline)).toBe(false);
    expect(canClaimWalkover(match({ arrived: { a: true, b: true } }), A.id, deadline)).toBe(false);
  });
});

describe('eliminatedIds', () => {
  it('lists the losers of decided matches only', () => {
    const eliminated = eliminatedIds([
      match({ status: 'finished', winnerId: A.id }),
      match({ round: 2, status: 'pending' }),
    ]);
    expect([...eliminated]).toEqual([B.id]);
  });
});
