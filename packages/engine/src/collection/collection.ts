// Card collection of an account: the cards it starts with, the fixed reward track of each faction
// and the check of a deck against the cards owned.
import { allCardDefs, findCardDef } from '../data/catalog';
import { PREMADE_DECKS } from '../data/premade';
import { FACTIONS, type CardDef, type DeckList, type Faction } from '../model/card';

/** Copies of each card a player owns, by card id (a leader counts as one copy). */
export type CardCounts = ReadonlyMap<number, number>;

/** A card missing from a deck's owner collection. */
export interface CollectionIssue {
  cardId: number;
  /** Copies the deck uses. */
  count: number;
  /** Copies the player owns. */
  owned: number;
}

/** One reward of a track: the card and which copy of it (1 = the first copy). */
interface TrackEntry {
  cardId: number;
  copy: number;
}

/** Strength used to order special and weather cards among the units of a track. */
const NON_UNIT_TRACK_STRENGTH = 5;

const isShared = (def: CardDef) =>
  def.faction === 'neutral' || def.faction === 'special' || def.faction === 'weather';

const isRewardable = (def: CardDef) => def.type !== 'leader' && !def.hero && def.count > 0;

const trackStrength = (def: CardDef) =>
  def.type === 'unit' ? def.strength : NON_UNIT_TRACK_STRENGTH;

function buildStarter(): CardCounts {
  const owned = new Map<number, number>();
  for (const deck of PREMADE_DECKS) {
    owned.set(deck.leader, 1);
    for (const [cardId, count] of deck.cards) {
      owned.set(cardId, Math.max(owned.get(cardId) ?? 0, count));
    }
  }
  return owned;
}

/** Cards every account starts with: every card of the premade decks, and their leaders. */
export const STARTER_COLLECTION: CardCounts = buildStarter();

/** Faction whose track gives a card: its own, or one assigned in turn for shared cards. */
function trackFactionOf(def: CardDef, sharedIndex: number): Faction | undefined {
  if (!isShared(def)) return def.faction as Faction;
  return FACTIONS[sharedIndex % FACTIONS.length];
}

function buildTracks(): Readonly<Record<Faction, readonly TrackEntry[]>> {
  const tracks: Record<Faction, TrackEntry[]> = {
    realms: [],
    nilfgaard: [],
    monsters: [],
    scoiatael: [],
    skellige: [],
  };
  let sharedIndex = 0;
  for (const def of allCardDefs()) {
    if (!isRewardable(def)) continue;
    const start = STARTER_COLLECTION.get(def.id) ?? 0;
    if (start >= def.count) continue;
    const faction = trackFactionOf(def, sharedIndex);
    if (isShared(def)) sharedIndex++;
    if (!faction) continue;
    for (let copy = start + 1; copy <= def.count; copy++) {
      tracks[faction].push({ cardId: def.id, copy });
    }
  }
  for (const faction of FACTIONS) {
    tracks[faction].sort((left, right) => {
      const leftDef = findCardDef(left.cardId);
      const rightDef = findCardDef(right.cardId);
      if (!leftDef || !rightDef) return 0;
      return (
        left.copy - right.copy ||
        trackStrength(leftDef) - trackStrength(rightDef) ||
        left.cardId - right.cardId
      );
    });
  }
  return tracks;
}

/**
 * Fixed reward track of each faction: winning with a deck of that faction gives its next card.
 * Heroes and leaders are not in the tracks (they come from achievements and the campaign).
 */
const TRACKS = buildTracks();

/** Cards of a faction's reward track, in order, one entry per copy. */
export function rewardTrack(faction: Faction): readonly number[] {
  return TRACKS[faction].map((entry) => entry.cardId);
}

/**
 * Adds the cards an account won to the cards it started with.
 *
 * @param granted - Copies won, by card id.
 * @returns The whole collection, never above a card's copy limit.
 */
export function withStarter(granted: CardCounts): CardCounts {
  const collection = new Map(STARTER_COLLECTION);
  for (const [cardId, count] of granted) {
    const max = Math.max(1, findCardDef(cardId)?.count ?? 0);
    collection.set(cardId, Math.min(max, (collection.get(cardId) ?? 0) + count));
  }
  return collection;
}

/** Next card a win with a faction gives, or null when its track is complete. */
export function nextReward(collection: CardCounts, faction: Faction): number | null {
  const entry = TRACKS[faction].find(({ cardId, copy }) => (collection.get(cardId) ?? 0) < copy);
  return entry?.cardId ?? null;
}

/** Cards still to win in a faction's track. */
export function remainingRewards(collection: CardCounts, faction: Faction): number {
  return TRACKS[faction].filter(({ cardId, copy }) => (collection.get(cardId) ?? 0) < copy).length;
}

/** Lists the cards of a deck its owner does not have (the leader included). */
export function collectionIssues(deck: DeckList, collection: CardCounts): CollectionIssue[] {
  const issues: CollectionIssue[] = [];
  if (!collection.get(deck.leader)) issues.push({ cardId: deck.leader, count: 1, owned: 0 });
  for (const [cardId, count] of deck.cards) {
    const owned = collection.get(cardId) ?? 0;
    if (count > owned) issues.push({ cardId, count, owned });
  }
  return issues;
}

/**
 * Removes from a deck the copies its owner does not have (the leader is kept).
 *
 * @param deck - Deck to fit.
 * @param collection - Cards owned.
 * @returns The deck with at most the owned copies of each card.
 */
export function fitToCollection(deck: DeckList, collection: CardCounts): DeckList {
  const cards = deck.cards.flatMap(([cardId, count]) => {
    const kept = Math.min(count, collection.get(cardId) ?? 0);
    return kept ? [[cardId, kept] as const] : [];
  });
  return { ...deck, cards };
}
