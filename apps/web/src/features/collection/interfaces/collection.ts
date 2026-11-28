import type { CardDef, Faction } from '@gwent/engine';

/** Tab of the "my cards" page. */
export type CollectionTab = 'owned' | 'tracks';

/** Group of cards shown together: a faction, the neutral units, or the special and weather cards. */
export type CardGroup = Faction | 'neutral' | 'special';

/** Filter of the "my cards" tab: one group, or every card. */
export type CardFilter = CardGroup | 'all';

/** A card the account owns, with its copies. */
export interface OwnedCard {
  def: CardDef;
  copies: number;
}
