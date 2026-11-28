import { findCardDef, type Faction } from '@gwent/engine';
import type { RewardTrack } from '@gwent/shared';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCardText } from '@/shared/i18n/useCardText';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { FactionShield } from '@/shared/ui/FactionShield';
import { GameCard } from '@/shared/ui/GameCard';

interface TrackCardProps {
  faction: Faction;
  track: RewardTrack;
}

export const TrackCard = ({ faction, track }: TrackCardProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const cardText = useCardText();
  const next = track.next === undefined ? undefined : findCardDef(track.next);
  const title = factionText(faction);

  return (
    <section aria-label={title} className="collection-track">
      <FactionShield faction={faction} className="size-[3cqw]" />
      <h2 className="text-[1.15cqw] text-gold-light">{title}</h2>
      {next ? (
        <>
          <p className="text-[0.8cqw] tracking-[0.3em] text-tan uppercase">
            {translate('collection.next')}
          </p>
          <div className="relative h-[11.5cqw] w-[6.1cqw]">
            <span aria-hidden className="collection-track-glow animate-turn-pulse" />
            <GameCard def={next} size="fill" lift={false} label={cardText(next).name} />
          </div>
          <p className="text-[0.95cqw] text-parchment-dark">{cardText(next).name}</p>
          <p className="text-[0.85cqw] text-tan">
            {translate('collection.remaining', { count: track.remaining })}
          </p>
        </>
      ) : (
        <p className="flex flex-1 items-center gap-[0.4cqw] text-[1.05cqw] text-lime-300">
          <Check aria-hidden className="size-[1.2cqw]" />
          {translate('collection.complete')}
        </p>
      )}
    </section>
  );
};
