import { findCardDef, type Faction } from '@gwent/engine';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAccount } from '@/features/account';
import { useCollection } from '@/features/collection';
import { useCardText } from '@/shared/i18n/useCardText';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { GameCard } from '@/shared/ui/GameCard';

interface DailyRewardProps {
  faction: Faction;
  wonToday: boolean;
}

export const DailyReward = ({ faction, wonToday }: DailyRewardProps) => {
  const { t: translate } = useTranslation();
  const cardText = useCardText();
  const factionText = useFactionText();
  const { profile, checking } = useAccount();
  const collection = useCollection();
  const track = collection.data?.tracks[faction];
  const next = track?.next === undefined ? undefined : findCardDef(track.next);

  const content = () => {
    if (checking) return null;
    if (!profile) {
      return <p className="text-body text-tan">{translate('daily.rewardNoAccount')}</p>;
    }
    if (wonToday) {
      return (
        <p className="flex items-center gap-[0.4cqw] text-body text-success">
          <Check aria-hidden className="size-[1.1cqw]" />
          {translate('daily.rewardDone')}
        </p>
      );
    }
    if (!track) return null;
    if (!next) {
      return (
        <p className="text-body text-tan">
          {translate('daily.rewardComplete', { faction: factionText(faction) })}
        </p>
      );
    }
    return (
      <div className="flex items-center gap-[0.8cqw]">
        <div className="relative h-[7.2cqw] w-[3.8cqw] shrink-0">
          <span aria-hidden className="reward-glow animate-turn-pulse" />
          <GameCard def={next} size="fill" label={cardText(next).name} />
        </div>
        <div className="flex flex-col gap-[0.2cqw]">
          <p className="text-small text-tan">{translate('daily.rewardNext')}</p>
          <p className="text-body-lg text-gold-light">{cardText(next).name}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="flex w-[16cqw] flex-col gap-[0.4cqw] upright:w-full upright:items-center upright:text-center">
      <p className="eyebrow">{translate('daily.rewardTitle')}</p>
      {content()}
    </div>
  );
};
