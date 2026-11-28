import { findCardDef, leadersOf, type DeckList } from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import { fitOwnedDeck } from './collection';
import { addCopy, copiesLeft, removeCopy } from './deck-edit';
import { deckToJson, parseDeckFile } from './deck-file';
import { matchesFilter } from './filters';
import { collectionCards } from './panel-cards';

const empty: DeckList = { faction: 'realms', leader: 22, cards: [] };
const DECOY = 1;
const BALLISTA = 27;
const NILFGAARD_UNIT = 61;

describe('deck editing', () => {
  it('adds copies up to the card limit, keeping the id order', () => {
    let deck = addCopy(empty, BALLISTA);
    for (let index = 0; index < 5; index++) deck = addCopy(deck, DECOY);
    expect(deck.cards).toEqual([
      [DECOY, 3],
      [BALLISTA, 1],
    ]);
    expect(copiesLeft(deck, DECOY)).toBe(0);
  });

  it('does not add a card from another faction', () => {
    expect(addCopy(empty, NILFGAARD_UNIT)).toBe(empty);
  });

  it('removes copies and drops the entry when it reaches zero', () => {
    const deck = addCopy(addCopy(empty, DECOY), DECOY);
    expect(removeCopy(deck, DECOY).cards).toEqual([[DECOY, 1]]);
    expect(removeCopy(removeCopy(deck, DECOY), DECOY).cards).toEqual([]);
    expect(removeCopy(empty, DECOY)).toBe(empty);
  });
});

describe('collectionCards', () => {
  const copiesOf = (cards: ReturnType<typeof collectionCards>, cardId: number) =>
    cards.find((card) => card.def.id === cardId)?.count ?? 0;

  it('offers every copy of every card in the free mode', () => {
    expect(copiesOf(collectionCards(empty), DECOY)).toBe(3);
  });

  it('offers only the copies the account owns and has not put in the deck yet', () => {
    const owned = new Map([[DECOY, 2]]);
    expect(copiesOf(collectionCards(empty, owned), DECOY)).toBe(2);
    expect(copiesOf(collectionCards(addCopy(empty, DECOY), owned), DECOY)).toBe(1);
    expect(copiesOf(collectionCards(empty, owned), BALLISTA)).toBe(0);
  });
});

describe('deck file', () => {
  it('round-trips the deck file format', () => {
    const deck: DeckList = {
      faction: 'realms',
      leader: 24,
      cards: [
        [5, 1],
        [1, 3],
      ],
    };
    expect(parseDeckFile(deckToJson(deck))).toEqual({ ok: true, deck });
  });

  it('tells invalid JSON apart from a wrong format', () => {
    expect(parseDeckFile('{ not json')).toEqual({ ok: false, error: 'notParsable' });
    expect(parseDeckFile('{"faction":"elves","leader":1,"cards":[]}')).toEqual({
      ok: false,
      error: 'badFormat',
    });
  });
});

describe('filters', () => {
  it('shows agile cards in both close and ranged', () => {
    const harpy = findCardDef(103)!;
    expect(matchesFilter(harpy, 'close')).toBe(true);
    expect(matchesFilter(harpy, 'ranged')).toBe(true);
    expect(matchesFilter(harpy, 'siege')).toBe(false);
  });
});

describe('fitOwnedDeck', () => {
  it('drops the copies the account lacks and swaps a leader it does not own', () => {
    const [leader, other] = leadersOf('realms');
    if (!leader || !other) throw new Error('realms needs two leaders');
    const owned = new Map([
      [other.id, 1],
      [BALLISTA, 1],
    ]);
    const deck: DeckList = {
      faction: 'realms',
      leader: leader.id,
      cards: [
        [BALLISTA, 2],
        [DECOY, 1],
      ],
    };
    expect(fitOwnedDeck(deck, owned)).toEqual({
      faction: 'realms',
      leader: other.id,
      cards: [[BALLISTA, 1]],
    });
  });
});
