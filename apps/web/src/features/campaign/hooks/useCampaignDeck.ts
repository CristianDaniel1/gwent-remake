import { collectionIssues, validateDeck } from '@gwent/engine';
import { selectDeckOf, useDecksStore } from '@/features/deck-builder';
import { useAccount } from '@/features/account';
import { useCollection } from '@/features/collection';

/**
 * Checks the deck the player takes to the campaign: complete, and with an account, made only of
 * cards the account owns.
 *
 * @returns The deck, whether it breaks the building rules, the copies the account lacks, whether
 * it is ready and whether the account data is still loading.
 */
export const useCampaignDeck = () => {
  const { profile, checking } = useAccount();
  const deck = useDecksStore(selectDeckOf(profile ? 'owned' : 'free'));
  const collection = useCollection();
  const owned = profile && collection.data ? new Map(collection.data.cards) : undefined;
  const isInvalid = !!validateDeck(deck).length;
  const notOwned = owned
    ? collectionIssues(deck, owned).reduce((total, issue) => total + issue.count - issue.owned, 0)
    : 0;
  return {
    deck,
    isInvalid,
    notOwned,
    isReady: !isInvalid && !notOwned,
    loading: checking || (!!profile && collection.isPending),
  };
};
