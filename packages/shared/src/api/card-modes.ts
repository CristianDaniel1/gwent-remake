// Kept apart from schemas.ts (which builds every Zod schema on load) so the list is cheap to import.
/** Which cards a deck may use: any card (free) or only the cards the account owns. */
export const CARD_MODES = ['free', 'collection'] as const;
export type CardMode = (typeof CARD_MODES)[number];
