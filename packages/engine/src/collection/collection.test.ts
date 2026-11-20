import { describe, expect, it } from 'vitest';
import { allCardDefs, findCardDef } from '../data/catalog';
import { PREMADE_DECKS } from '../data/premade';
import { FACTIONS, type DeckList } from '../model/card';
import {
  collectionIssues,
  fitToCollection,
  nextReward,
  remainingRewards,
  rewardTrack,
  STARTER_COLLECTION,
  withStarter,
  type CardCounts,
} from './collection';

const premade = (index: number) => {
  const deck = PREMADE_DECKS[index];
  if (!deck) throw new Error(`no premade deck ${index}`);
  return deck;
};

/** Takes every reward of a faction's track, one win at a time. */
const winAll = (faction: (typeof FACTIONS)[number]) => {
  let collection: CardCounts = STARTER_COLLECTION;
  const won: number[] = [];
  for (let reward = nextReward(collection, faction); reward !== null;) {
    won.push(reward);
    const next = new Map(collection);
    next.set(reward, (next.get(reward) ?? 0) + 1);
    collection = next;
    reward = nextReward(collection, faction);
  }
  return { collection, won };
};

describe('starter collection', () => {
  it.each(PREMADE_DECKS.map((deck, index) => [index, deck] as const))(
    'owns every card of the premade deck %i',
    (_, deck) => {
      expect(collectionIssues(deck, STARTER_COLLECTION)).toEqual([]);
    },
  );
});

describe('reward tracks', () => {
  it('give every missing copy once, heroes and leaders aside', () => {
    const missing = allCardDefs()
      .filter((def) => def.type !== 'leader' && !def.hero && def.count > 0)
      .reduce((total, def) => total + def.count - (STARTER_COLLECTION.get(def.id) ?? 0), 0);
    const tracked = FACTIONS.reduce((total, faction) => total + rewardTrack(faction).length, 0);
    expect(tracked).toBe(missing);
  });

  it('never put one card in two tracks', () => {
    const owners = new Map<number, string>();
    for (const faction of FACTIONS) {
      for (const cardId of rewardTrack(faction)) {
        expect(owners.get(cardId) ?? faction).toBe(faction);
        owners.set(cardId, faction);
      }
    }
  });

  it.each(FACTIONS)('give the %s cards in track order until it is complete', (faction) => {
    const { collection, won } = winAll(faction);
    expect(won).toEqual(rewardTrack(faction));
    expect(remainingRewards(collection, faction)).toBe(0);
    for (const cardId of won) {
      expect(collection.get(cardId)).toBeLessThanOrEqual(findCardDef(cardId)?.count ?? 0);
    }
  });

  it('counts down the cards left in a track', () => {
    const faction = 'nilfgaard';
    const before = remainingRewards(STARTER_COLLECTION, faction);
    const reward = nextReward(STARTER_COLLECTION, faction);
    if (reward === null) throw new Error('empty track');
    const collection = withStarter(new Map([[reward, 1]]));
    expect(remainingRewards(collection, faction)).toBe(before - 1);
  });
});

describe('withStarter', () => {
  it('never goes above the copy limit of a card', () => {
    const [cardId] = rewardTrack('realms');
    if (cardId === undefined) throw new Error('empty track');
    const collection = withStarter(new Map([[cardId, 99]]));
    expect(collection.get(cardId)).toBe(findCardDef(cardId)?.count);
  });
});

describe('collectionIssues and fitToCollection', () => {
  const [cardId] = rewardTrack('realms');
  const deck: DeckList = { ...premade(0), cards: [...premade(0).cards, [cardId ?? 0, 1]] };

  it('lists a card the player does not own', () => {
    expect(collectionIssues(deck, STARTER_COLLECTION)).toEqual([
      { cardId, count: 1, owned: STARTER_COLLECTION.get(cardId ?? 0) ?? 0 },
    ]);
  });

  it('lists a leader the player does not own', () => {
    const leader = allCardDefs().find(
      (def) => def.type === 'leader' && def.faction === 'realms' && !STARTER_COLLECTION.has(def.id),
    );
    if (!leader) throw new Error('every realms leader is owned');
    expect(collectionIssues({ ...premade(0), leader: leader.id }, STARTER_COLLECTION)).toEqual([
      { cardId: leader.id, count: 1, owned: 0 },
    ]);
  });

  it('removes the copies the player does not own', () => {
    expect(fitToCollection(deck, STARTER_COLLECTION)).toEqual(premade(0));
  });
});
