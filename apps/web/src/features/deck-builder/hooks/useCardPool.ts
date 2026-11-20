import { useMemo } from 'react';
import { useAccount, useCollection } from '@/features/server';
import { useSettingsStore } from '@/features/settings';
import { toCardCounts } from '../lib/collection';

/**
 * Tells which cards the deck builder offers: every card, or only the account's collection.
 *
 * @returns The chosen mode, the owned cards when the collection applies (undefined = every card),
 * whether the collection is still loading and whether an account is signed in.
 */
export const useCardPool = () => {
  const cardMode = useSettingsStore((store) => store.cardMode);
  const { profile } = useAccount();
  const collection = useCollection();
  const useOwned = cardMode === 'collection' && !!profile;
  const owned = useMemo(
    () => (useOwned && collection.data ? toCardCounts(collection.data) : undefined),
    [useOwned, collection.data],
  );
  return {
    cardMode,
    owned,
    loading: useOwned && collection.isPending,
    hasAccount: !!profile,
  };
};
