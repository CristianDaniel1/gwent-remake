import type { TFunction } from 'i18next';
import type { defaultNS } from './resources';

type Namespace = typeof defaultNS | 'cards' | 'game';

/**
 * Translates a key built at runtime from data (ids of cards, factions, achievements, rules…).
 * The typed `translate` only takes keys it can check, so these go through this one unchecked call.
 *
 * @param translate - Translation function of the namespace that holds the key.
 * @param key - Full key, e.g. `faction.realms.name`.
 * @returns The text, or the key itself when it has no translation.
 */
export const translateKey = <N extends Namespace>(translate: TFunction<N>, key: string): string =>
  translate(key as never) as unknown as string;
