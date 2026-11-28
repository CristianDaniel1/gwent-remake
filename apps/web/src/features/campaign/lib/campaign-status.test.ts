import { CAMPAIGN_OPPONENTS } from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import { nextOpponentId, opponentStatus, sanitizeBeaten } from './campaign-status';

const [first, second, third] = CAMPAIGN_OPPONENTS.map((opponent) => opponent.id);

describe('opponentStatus', () => {
  it('opens the next opponent after each win and locks the rest', () => {
    const beaten = new Set([first ?? '']);
    expect(opponentStatus(first ?? '', beaten)).toBe('beaten');
    expect(opponentStatus(second ?? '', beaten)).toBe('open');
    expect(opponentStatus(third ?? '', beaten)).toBe('locked');
  });
});

describe('sanitizeBeaten', () => {
  it('keeps only known opponents from stored data', () => {
    expect(sanitizeBeaten({ beaten: [first, 'ghost', 3] })).toEqual([]);
    expect(sanitizeBeaten({ beaten: [first, 'ghost'] })).toEqual([first]);
    expect(sanitizeBeaten(null)).toEqual([]);
  });
});

describe('nextOpponentId', () => {
  it('points to the first opponent not beaten, or the last one when all were beaten', () => {
    expect(nextOpponentId(new Set())).toBe(first);
    expect(nextOpponentId(new Set([first ?? '']))).toBe(second);
    const everyone = new Set(CAMPAIGN_OPPONENTS.map((opponent) => opponent.id));
    expect(nextOpponentId(everyone)).toBe(CAMPAIGN_OPPONENTS.at(-1)?.id);
  });
});
