import { PREMADE_DECKS, type DeckList } from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import { decodeDeckCode, encodeDeckCode } from './deck-code';

const REALMS_DECK: DeckList = {
  faction: 'realms',
  leader: 24,
  cards: [
    [1, 3],
    [5, 1],
  ],
};

const firstPremade = (): DeckList => {
  const deck = PREMADE_DECKS[0];
  if (!deck) throw new Error('No premade decks');
  return deck;
};

describe('encodeDeckCode', () => {
  it('starts with the faction prefix and the card total', () => {
    expect(encodeDeckCode(REALMS_DECK)).toMatch(/^NR-4-[\w-]+$/);
  });

  it('rejects a card id that does not fit in a byte', () => {
    expect(() => encodeDeckCode({ ...REALMS_DECK, cards: [[300, 1]] })).toThrow(RangeError);
  });
});

describe('decodeDeckCode', () => {
  it.each(PREMADE_DECKS.map((deck) => [deck.faction, deck] as const))(
    'round-trips the premade %s deck',
    (_, deck) => {
      expect(decodeDeckCode(encodeDeckCode(deck))).toEqual(deck);
    },
  );

  it('accepts surrounding spaces and a lowercase prefix', () => {
    const code = encodeDeckCode(REALMS_DECK).replace('NR', 'nr');
    expect(decodeDeckCode(`  ${code}\n`)).toEqual(REALMS_DECK);
  });

  it('rejects a code whose card total does not match', () => {
    const code = encodeDeckCode(REALMS_DECK).replace('-4-', '-5-');
    expect(decodeDeckCode(code)).toBeNull();
  });

  it('rejects an unknown faction prefix', () => {
    const code = encodeDeckCode(REALMS_DECK).replace('NR', 'XX');
    expect(decodeDeckCode(code)).toBeNull();
  });

  it('rejects a payload from another version', () => {
    const [prefix, total] = encodeDeckCode(firstPremade()).split('-');
    expect(decodeDeckCode(`${prefix}-${total}-AhgBAw`)).toBeNull();
  });

  it.each(['', 'hello', 'NR-4', 'NR-x-AQID', 'NR-4-A'])('rejects the malformed code %j', (code) => {
    expect(decodeDeckCode(code)).toBeNull();
  });

  it('rejects a card with zero copies', () => {
    expect(decodeDeckCode('NR-0-ARgBAA')).toBeNull();
  });
});
