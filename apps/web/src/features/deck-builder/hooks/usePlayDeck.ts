import { useProfile } from '@/features/account';
import { useSettingsStore } from '@/features/settings';
import { selectDeckOf, useDecksStore } from '../store/decks.store';

/**
 * Reads the deck the player takes to a match outside the campaign, whatever deck was edited last.
 *
 * @returns The deck limited to the collection when that mode is chosen and an account is signed
 * in, otherwise the free deck.
 */
export const usePlayDeck = () => {
  const cardMode = useSettingsStore((store) => store.cardMode);
  const profile = useProfile();
  const usesCollection = cardMode === 'collection' && !!profile;
  return useDecksStore(selectDeckOf(usesCollection ? 'owned' : 'free'));
};
