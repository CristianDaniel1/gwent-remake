import { Injectable } from '@nestjs/common';
import {
  collectionIssues,
  nextReward,
  withStarter,
  type CardCounts,
  type CollectionIssue,
  type DeckList,
  type Faction,
} from '@gwent/engine';
import type { Collection } from '@gwent/shared';
import { CollectionRepository } from './collection.repository';
import { toCollection } from './helpers/collection.mappers';

/** Card collection of each account: the starter cards plus the cards it won. */
@Injectable()
export class CollectionService {
  constructor(private readonly cards: CollectionRepository) {}

  /**
   * Reads the cards an account owns.
   *
   * @param profileId - Account id.
   * @returns Copies owned of each card.
   */
  async owned(profileId: string): Promise<CardCounts> {
    const rows = await this.cards.listWon(profileId);
    return withStarter(new Map(rows.map((row) => [row.cardId, row.count])));
  }

  /**
   * Reads the collection of an account with the next reward of each faction.
   *
   * @param profileId - Account id.
   * @returns The collection.
   */
  async view(profileId: string): Promise<Collection> {
    const collection = await this.owned(profileId);
    return toCollection(collection);
  }

  /**
   * Gives an account the next card of a faction's reward track.
   *
   * @param profileId - Account id.
   * @param faction - Faction of the deck that won.
   * @returns The card given, or undefined when the track is complete.
   */
  async grantNext(profileId: string, faction: Faction): Promise<number | undefined> {
    const collection = await this.owned(profileId);
    const reward = nextReward(collection, faction);
    if (reward === null) return undefined;
    await this.cards.addCopy(profileId, reward);
    return reward;
  }

  /**
   * Lists the cards of a deck the account does not own.
   *
   * @param profileId - Account id.
   * @param deck - Deck to check.
   * @returns The missing cards (empty when the account owns the whole deck).
   */
  async deckIssues(profileId: string, deck: DeckList): Promise<CollectionIssue[]> {
    const collection = await this.owned(profileId);
    return collectionIssues(deck, collection);
  }
}
