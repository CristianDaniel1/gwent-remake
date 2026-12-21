import { FACTIONS, type CardCounts, type CardDef } from '@gwent/engine';
import type { Collection } from '@gwent/shared';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCardText } from '@/shared/i18n/useCardText';
import { CardTile } from '@/shared/ui/CardTile';
import { missingSpecials } from '../lib/collection-stats';
import { CardViewer } from './CardViewer';
import { TrackCard } from './TrackCard';

interface RewardTracksProps {
  owned: CardCounts;
  tracks: Collection['tracks'];
}

export const RewardTracks = ({ owned, tracks }: RewardTracksProps) => {
  const { t: translate } = useTranslation();
  const cardText = useCardText();
  const [viewing, setViewing] = useState<CardDef>();
  const missing = missingSpecials(owned).map((def) => ({ def, copies: 0 }));

  return (
    <>
      <div className="page-shelves">
        <p className="mx-auto max-w-[60cqw] text-center text-body text-tan">
          {translate('collection.intro')}
        </p>
        <div className="flex justify-center gap-[1.2cqw] upright:flex-wrap">
          {FACTIONS.map((faction) => {
            const track = tracks[faction];
            return track && <TrackCard key={faction} faction={faction} track={track} />;
          })}
        </div>
        {!!missing.length && (
          <section
            aria-label={translate('collection.locked')}
            className="flex flex-col gap-[0.8cqw]"
          >
            <h2 className="page-shelf-title">
              {translate('collection.locked')}
              <span className="text-body text-tan/70">{missing.length}</span>
            </h2>
            <p className="text-body text-tan">{translate('collection.lockedHint')}</p>
            <ul className="grid grid-cols-[repeat(auto-fill,6.6cqw)] gap-[1cqw] upright:justify-center">
              {missing.map(({ def }) => (
                <li key={def.id}>
                  <CardTile
                    def={def}
                    label={cardText(def).name}
                    onClick={() => setViewing(def)}
                    className="brightness-50 grayscale-[0.7] hover:brightness-75"
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <AnimatePresence>
        {viewing && (
          <CardViewer
            title={translate('collection.locked')}
            cards={missing}
            start={viewing}
            onClose={() => setViewing(undefined)}
          />
        )}
      </AnimatePresence>
    </>
  );
};
