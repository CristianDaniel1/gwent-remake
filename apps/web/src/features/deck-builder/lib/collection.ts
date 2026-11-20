import type { CardCounts } from '@gwent/engine';
import type { Collection } from '@gwent/shared';

/**
 * Reads the cards of a collection as copies by card id.
 *
 * @param collection - Collection from the server.
 * @returns Copies owned of each card.
 */
export const toCardCounts = (collection: Collection): CardCounts => new Map(collection.cards);
