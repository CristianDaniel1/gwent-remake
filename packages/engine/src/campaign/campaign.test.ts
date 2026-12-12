import { describe, expect, it } from 'vitest';
import { AI_DIFFICULTIES } from '../ai/difficulties';
import { rewardTrack, STARTER_COLLECTION } from '../collection/collection';
import { ACHIEVEMENTS } from '../achievements/achievements';
import { allCardDefs } from '../data/catalog';
import { CAMPAIGN_OPPONENTS, findCampaignOpponent } from '../data/campaign';
import { validateDeck } from '../core/deck-validation';
import { getMutator } from '../mechanics/registry';
import { FACTIONS } from '../model/card';
import { buildCampaign, isCampaignOpen } from './campaign';

describe('campaign opponents', () => {
  it.each(CAMPAIGN_OPPONENTS.map((opponent) => [opponent.id, opponent] as const))(
    '%s plays a valid deck with known rules and its reward hero',
    (_, opponent) => {
      expect(validateDeck(opponent.deck)).toEqual([]);
      expect(opponent.mutators.every((id) => !!getMutator(id))).toBe(true);
      expect(opponent.deck.cards.some(([cardId]) => cardId === opponent.reward)).toBe(true);
    },
  );

  it('give every hero that no deck, track or achievement gives, once each', () => {
    const tracked = new Set(FACTIONS.flatMap((faction) => rewardTrack(faction)));
    const achieved = new Set(ACHIEVEMENTS.map((achievement) => achievement.reward));
    const lockedHeroes = allCardDefs()
      .filter(
        (def) =>
          def.hero &&
          def.count > 0 &&
          !STARTER_COLLECTION.has(def.id) &&
          !tracked.has(def.id) &&
          !achieved.has(def.id),
      )
      .map((def) => def.id);
    const rewards = CAMPAIGN_OPPONENTS.map((opponent) => opponent.reward);
    expect([...rewards].sort()).toEqual(lockedHeroes.sort());
  });

  it('never gets easier from one opponent to the next', () => {
    const levels = CAMPAIGN_OPPONENTS.map((opponent) =>
      AI_DIFFICULTIES.indexOf(opponent.difficulty),
    );
    expect(levels).toEqual([...levels].sort((left, right) => left - right));
  });

  it('finds an opponent by id', () => {
    expect(findCampaignOpponent('jarl')?.reward).toBe(197);
    expect(findCampaignOpponent('missing')).toBeUndefined();
  });

  it('rejects an opponent that starts from a missing premade deck', () => {
    const spec = { id: 'ghost', premade: 99, leader: 22, extraCards: [], difficulty: 'easy' };
    expect(() => buildCampaign([{ ...spec, mutators: [], personality: {}, reward: 72 }])).toThrow(
      'no premade deck 99',
    );
  });
});

describe('isCampaignOpen', () => {
  const [first, second, third] = CAMPAIGN_OPPONENTS;
  if (!first || !second || !third) throw new Error('the campaign needs three opponents');

  it('opens the first opponent and each one after the one before is beaten', () => {
    const beaten = new Set([first.id]);
    expect(isCampaignOpen(CAMPAIGN_OPPONENTS, first.id, new Set())).toBe(true);
    expect(isCampaignOpen(CAMPAIGN_OPPONENTS, second.id, beaten)).toBe(true);
    expect(isCampaignOpen(CAMPAIGN_OPPONENTS, third.id, beaten)).toBe(false);
    expect(isCampaignOpen(CAMPAIGN_OPPONENTS, 'missing', beaten)).toBe(false);
  });
});
