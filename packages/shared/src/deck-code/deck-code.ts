import type { DeckList, Faction } from '@gwent/engine';
import { DeckSchema } from '../schemas/deck';
import { fromBase64Url, toBase64Url } from './base64url';

/** Version byte written at the start of every deck code payload. */
export const DECK_CODE_VERSION = 1;

/** Short prefix that opens a deck code, per faction. */
export const DECK_CODE_PREFIXES: Readonly<Record<Faction, string>> = {
  realms: 'NR',
  nilfgaard: 'NG',
  monsters: 'MO',
  scoiatael: 'SC',
  skellige: 'SK',
};

const MAX_BYTE = 255;

const DECK_CODE_PATTERN = /^([A-Za-z]{2})-(\d{1,3})-([\w-]+)$/;

const factionFromPrefix = (prefix: string): Faction | null => {
  const factions = Object.keys(DECK_CODE_PREFIXES) as Faction[];
  return factions.find((faction) => DECK_CODE_PREFIXES[faction] === prefix) ?? null;
};

const countCards = (cards: DeckList['cards']): number =>
  cards.reduce((total, [, count]) => total + count, 0);

const fitsInByte = (value: number): boolean =>
  Number.isInteger(value) && value >= 0 && value <= MAX_BYTE;

const readCards = (payload: readonly number[]): [number, number][] | null => {
  if (payload.length % 2 !== 0) return null;
  const cards: [number, number][] = [];
  for (let index = 0; index < payload.length; index += 2) {
    cards.push([payload[index] ?? 0, payload[index + 1] ?? 0]);
  }
  return cards;
};

/**
 * Encodes a deck as a short shareable code, such as `NR-24-AQ...`.
 *
 * @param deck - Deck to encode.
 * @returns The deck code.
 * @throws RangeError - When a card id, count or the leader does not fit in one byte.
 */
export const encodeDeckCode = (deck: DeckList): string => {
  const bytes = [DECK_CODE_VERSION, deck.leader, ...deck.cards.flat()];
  if (!bytes.every(fitsInByte)) throw new RangeError('Deck does not fit in a deck code');
  return `${DECK_CODE_PREFIXES[deck.faction]}-${countCards(deck.cards)}-${toBase64Url(bytes)}`;
};

/**
 * Decodes a deck code, checking its format (the deck building rules are not checked).
 *
 * @param code - Deck code, surrounding spaces allowed.
 * @returns The deck, or null when the code is not valid.
 */
export const decodeDeckCode = (code: string): DeckList | null => {
  const match = DECK_CODE_PATTERN.exec(code.trim());
  if (!match) return null;
  const [, prefix = '', total = '', payload = ''] = match;
  const faction = factionFromPrefix(prefix.toUpperCase());
  const bytes = fromBase64Url(payload);
  if (!faction || !bytes || bytes[0] !== DECK_CODE_VERSION || bytes.length < 2) return null;
  const cards = readCards(bytes.slice(2));
  if (!cards || countCards(cards) !== Number(total)) return null;
  const parsed = DeckSchema.safeParse({ faction, leader: bytes[1], cards });
  return parsed.success ? parsed.data : null;
};
