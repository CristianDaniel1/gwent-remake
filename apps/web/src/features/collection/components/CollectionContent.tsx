import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Tabs } from '@/shared/ui/Tabs';
import { useCollection } from '../api/queries';
import { COLLECTION_TABS } from '../data/collection';
import type { CollectionTab } from '../interfaces/collection';
import { collectionTotals } from '../lib/collection-stats';
import { CollectionProgress } from './CollectionProgress';
import { OwnedCards } from './OwnedCards';
import { RewardTracks } from './RewardTracks';

export const CollectionContent = () => {
  const { t: translate } = useTranslation();
  const collection = useCollection();
  const [tab, setTab] = useState<CollectionTab>('owned');

  if (collection.isError) return <ErrorMessage />;
  if (!collection.data) return <LoadingState />;
  const owned = new Map(collection.data.cards);
  const { owned: ownedCount, total } = collectionTotals(owned);

  return (
    <>
      <CollectionProgress owned={ownedCount} total={total} />
      <Tabs
        tabs={COLLECTION_TABS}
        current={tab}
        labelOf={(name) => translate(`collection.tabs.${name}`)}
        onChange={setTab}
      />
      <div
        role="tabpanel"
        aria-label={translate(`collection.tabs.${tab}`)}
        className="flex min-h-0 w-full flex-1 flex-col items-center gap-[1cqw]"
      >
        {tab === 'owned' ? (
          <OwnedCards owned={owned} />
        ) : (
          <RewardTracks owned={owned} tracks={collection.data.tracks} />
        )}
      </div>
    </>
  );
};
