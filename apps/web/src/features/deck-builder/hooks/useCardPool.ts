import { useAccount } from '@/features/account';
import { useCollection } from '@/features/collection';
import { useSettingsStore } from '@/features/settings';
import { toCardCounts } from '../lib/collection';

/**
 * Tells which cards the deck builder offers: every card, or only the account's collection.
 *
 * @param requireCollection - Whether a signed-in account must use its collection whatever the
 * chosen mode (campaign decks).
 * @returns The chosen mode, the owned cards when the collection applies (undefined = every card),
 * whether the collection applies, whether it is still loading and whether an account is signed in.
 */
export const useCardPool = (requireCollection = false) => {
  const cardMode = useSettingsStore((store) => store.cardMode);
  const { profile } = useAccount();
  const collection = useCollection();
  const usesOwned = (requireCollection || cardMode === 'collection') && !!profile;
  const owned = usesOwned && collection.data ? toCardCounts(collection.data) : undefined;
  return {
    cardMode,
    owned,
    usesCollection: usesOwned,
    loading: usesOwned && collection.isPending,
    hasAccount: !!profile,
  };
};
