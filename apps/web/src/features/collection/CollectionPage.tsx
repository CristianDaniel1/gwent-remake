import { FACTIONS } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountForm, useAccount, useCollection } from '@/features/server';
import { useCardText } from '@/shared/i18n/useCardText';
import { ONLINE_MENU_PATH } from '@/shared/constants/routes';
import { BackButton } from '@/shared/ui/BackButton';
import { Stage } from '@/shared/ui/Stage';
import { TrackCard } from './components/TrackCard';
import { collectionTotals, missingSpecials } from './lib/collection-stats';

export const CollectionPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const cardText = useCardText();
  const { online, checking, failed, profile } = useAccount();
  const collection = useCollection();

  const content = () => {
    if (checking) return null;
    if (!online) return <p className="max-w-[40cqw] text-center">{translate('server.offline')}</p>;
    if (failed || collection.isError) return <p role="alert">{translate('server.error')}</p>;
    if (!profile) {
      return (
        <>
          <p>{translate('collection.needAccount')}</p>
          <AccountForm />
        </>
      );
    }
    if (!collection.data) return null;
    const owned = new Map(collection.data.cards);
    const totals = collectionTotals(owned);
    const missing = missingSpecials(owned);
    const { tracks } = collection.data;
    return (
      <>
        <p className="text-[1.1cqw] text-gold-light">{translate('collection.owned', totals)}</p>
        <div className="flex flex-wrap justify-center gap-[1cqw]">
          {FACTIONS.map((faction) => {
            const track = tracks[faction];
            return track && <TrackCard key={faction} faction={faction} track={track} />;
          })}
        </div>
        {!!missing.length && (
          <section className="flex max-w-[70cqw] flex-col items-center gap-[0.4cqw] text-center">
            <h2 className="text-[1.15cqw] text-gold">{translate('collection.locked')}</h2>
            <p className="text-[0.9cqw] text-[tan]">{translate('collection.lockedHint')}</p>
            <p className="text-[0.9cqw]">{missing.map((def) => cardText(def).name).join(' · ')}</p>
          </section>
        )}
      </>
    );
  };

  return (
    <Stage scene="history">
      <div className="absolute inset-0 flex flex-col items-center gap-[1.2cqw] overflow-y-auto bg-black/80 px-[4cqw] py-[3cqw]">
        <BackButton onClick={() => void navigate(ONLINE_MENU_PATH)} />
        <h1 className="text-[2.4cqw] text-gold">{translate('collection.title')}</h1>
        <p className="max-w-[50cqw] text-center text-[1cqw] text-[tan]">
          {translate('collection.intro')}
        </p>
        {content()}
      </div>
    </Stage>
  );
};
