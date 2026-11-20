import { findCardDef, type Faction } from '@gwent/engine';
import type { RewardTrack } from '@gwent/shared';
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
    <section
      aria-label={title}
      className="flex w-[14cqw] flex-col items-center gap-[0.5cqw] rounded border border-gold/30 bg-ink/70 p-[0.8cqw] text-center"
    >
      <h2 className="flex items-center gap-[0.4cqw] text-[1.05cqw] text-gold">
        <FactionShield faction={faction} className="size-[1.4cqw]" />
        {title}
      </h2>
      {next ? (
        <>
          <p className="text-[0.85cqw] text-[tan]">{translate('collection.next')}</p>
          <div className="h-[11cqw] w-[5.8cqw]">
            <GameCard def={next} size="fill" lift={false} label={cardText(next).name} />
          </div>
          <p className="text-[0.85cqw]">
            {translate('collection.remaining', { count: track.remaining })}
          </p>
        </>
      ) : (
        <p className="text-[0.95cqw] text-lime-300">{translate('collection.complete')}</p>
      )}
    </section>
  );
};
