import { describe, expect, it } from 'vitest';
import type { BracketMatch } from '../interfaces/tournament.interfaces';
import { bracketSize, buildBracket, decideMatch, nextPlace } from './bracket';

const NOW = new Date('2026-11-22T12:00:00Z');
const LATER = new Date('2026-11-22T12:30:00Z');
const players = (count: number) => Array.from({ length: count }, (_, index) => `player-${index}`);

const matchAt = (matches: readonly BracketMatch[], round: number, slot: number) => {
  const found = matches.find((match) => match.round === round && match.slot === slot);
  if (!found) throw new Error(`no match at round ${round}, slot ${slot}`);
  return found;
};

describe('bracketSize', () => {
  it.each([
    [2, 2],
    [3, 4],
    [4, 4],
    [5, 8],
    [8, 8],
  ])('fits %i players in %i places', (count, size) => {
    expect(bracketSize(count)).toBe(size);
  });
});

describe('nextPlace', () => {
  it.each([
    [1, 0, { round: 2, slot: 0, side: 'A' }],
    [1, 1, { round: 2, slot: 0, side: 'B' }],
    [1, 3, { round: 2, slot: 1, side: 'B' }],
    [2, 0, { round: 3, slot: 0, side: 'A' }],
  ])('sends the winner of round %i, slot %i to the right side', (round, slot, place) => {
    expect(nextPlace(round, slot)).toEqual(place);
  });
});

describe('buildBracket', () => {
  it('plays a single final with two players', () => {
    const { matches } = buildBracket(players(2), NOW);
    expect(matches).toEqual([
      expect.objectContaining({
        round: 1,
        slot: 0,
        playerAId: 'player-0',
        playerBId: 'player-1',
        status: 'ready',
        readyAt: NOW,
      }),
    ]);
  });

  it('builds every round of an eight-player bracket', () => {
    const { matches } = buildBracket(players(8), NOW);
    expect(matches.map((match) => match.round)).toEqual([1, 1, 1, 1, 2, 2, 3]);
    expect(matches.filter((match) => match.status === 'ready')).toHaveLength(4);
  });

  it('gives byes to the players without an opponent and moves them on', () => {
    const { matches } = buildBracket(players(5), NOW);
    const firstRound = matches.filter((match) => match.round === 1);
    expect(firstRound.filter((match) => match.decidedBy === 'bye')).toHaveLength(3);
    expect(matchAt(matches, 1, 0)).toMatchObject({ playerBId: 'player-4', status: 'ready' });
    expect(matchAt(matches, 2, 1)).toMatchObject({
      playerAId: 'player-2',
      playerBId: 'player-3',
      status: 'ready',
      readyAt: NOW,
    });
    expect(matchAt(matches, 2, 0)).toMatchObject({ playerBId: 'player-1', status: 'pending' });
  });

  it('never leaves a first-round match without players', () => {
    for (let count = 2; count <= 8; count++) {
      const { matches } = buildBracket(players(count), NOW);
      const firstRound = matches.filter((match) => match.round === 1);
      expect(firstRound.every((match) => match.playerAId)).toBe(true);
    }
  });
});

describe('decideMatch', () => {
  it('moves the winner on and readies the next match once both are known', () => {
    let { matches } = buildBracket(players(4), NOW);
    matches = decideMatch(matches, { round: 1, slot: 0 }, 'player-2', null, LATER).matches;
    expect(matchAt(matches, 1, 0)).toMatchObject({ status: 'finished', winnerId: 'player-2' });
    expect(matchAt(matches, 2, 0)).toMatchObject({ playerAId: 'player-2', status: 'pending' });

    matches = decideMatch(matches, { round: 1, slot: 1 }, 'player-1', 'walkover', LATER).matches;
    expect(matchAt(matches, 1, 1).decidedBy).toBe('walkover');
    expect(matchAt(matches, 2, 0)).toMatchObject({
      playerAId: 'player-2',
      playerBId: 'player-1',
      status: 'ready',
      readyAt: LATER,
    });
  });

  it('crowns the winner of the final', () => {
    const { matches } = buildBracket(players(2), NOW);
    const update = decideMatch(matches, { round: 1, slot: 0 }, 'player-1', null, LATER);
    expect(update.championId).toBe('player-1');
  });

  it('refuses a match that is not ready', () => {
    const { matches } = buildBracket(players(4), NOW);
    expect(() => decideMatch(matches, { round: 2, slot: 0 }, 'player-0', null, LATER)).toThrow(
      'The match is not ready',
    );
  });

  it('refuses a winner who does not play the match', () => {
    const { matches } = buildBracket(players(4), NOW);
    expect(() => decideMatch(matches, { round: 1, slot: 0 }, 'player-1', null, LATER)).toThrow(
      'The winner does not play this match',
    );
  });
});
