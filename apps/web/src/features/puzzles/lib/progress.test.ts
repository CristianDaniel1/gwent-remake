import { PUZZLES } from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import { nextPuzzleId, sanitizeSolved } from './progress';

const idAt = (index: number): string => {
  const puzzle = PUZZLES[index];
  if (!puzzle) throw new Error(`No puzzle at ${index}`);
  return puzzle.id;
};

describe('sanitizeSolved', () => {
  it('keeps known puzzle ids once each', () => {
    expect(sanitizeSolved({ solved: [idAt(0), idAt(0), idAt(1)] })).toEqual([idAt(0), idAt(1)]);
  });

  it.each([null, {}, { solved: 'all' }, { solved: ['nope', 3] }])(
    'reads %j as nothing solved',
    (persisted) => {
      expect(sanitizeSolved(persisted)).toEqual([]);
    },
  );
});

describe('nextPuzzleId', () => {
  it('returns the following puzzle', () => {
    expect(nextPuzzleId(idAt(0))).toBe(idAt(1));
  });

  it('returns null after the last puzzle and for an unknown one', () => {
    expect(nextPuzzleId(idAt(PUZZLES.length - 1))).toBeNull();
    expect(nextPuzzleId('nope')).toBeNull();
  });
});
