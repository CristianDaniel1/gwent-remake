import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountForm, useAccount } from '@/features/account';
import { useCollection } from './api/queries';
import { ONLINE_MENU_PATH } from '@/shared/constants/routes';
import { LoadingState } from '@/shared/ui/LoadingState';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Stage } from '@/shared/ui/Stage';
import { CollectionProgress } from './components/CollectionProgress';
import { CollectionTabs } from './components/CollectionTabs';
import { OwnedCards } from './components/OwnedCards';
import { RewardTracks } from './components/RewardTracks';
import type { CollectionTab } from './interfaces/collection';
import { collectionTotals } from './lib/collection-stats';

export const CollectionPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { online, checking, failed, profile } = useAccount();
  const collection = useCollection();
  const [tab, setTab] = useState<CollectionTab>('owned');

  const content = () => {
    if (checking) return <LoadingState />;
    if (!online) return <p className="max-w-[40cqw] text-center">{translate('server.offline')}</p>;
    if (failed || collection.isError)
      return (
        <p role="alert" className="text-danger-light">
          {translate('server.error')}
        </p>
      );
    if (!profile) {
      return (
        <>
          <p>{translate('collection.needAccount')}</p>
          <AccountForm />
        </>
      );
    }
    if (!collection.data) return <LoadingState />;
    const owned = new Map(collection.data.cards);
    const { owned: ownedCount, total } = collectionTotals(owned);
    return (
      <>
        <CollectionProgress owned={ownedCount} total={total} />
        <CollectionTabs current={tab} onChange={setTab} />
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

  return (
    <Stage scene="history">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(0,0,0,0.55),rgba(0,0,0,0.92)_75%)]"
      />
      <div className="absolute inset-0 flex flex-col items-center gap-[1cqw] px-[4cqw] pt-[2cqw] pb-[1.6cqw]">
        <PageHeader
          onBack={() => void navigate(ONLINE_MENU_PATH)}
          title={translate('collection.title')}
        />
        {content()}
      </div>
    </Stage>
  );
};
