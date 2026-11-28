import { findCardDef, type CampaignOpponent } from '@gwent/engine';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '@/features/server';
import { useCardText } from '@/shared/i18n/useCardText';
import { GameCard } from '@/shared/ui/GameCard';
import type { OpponentStatus } from '../interfaces/campaign';

interface OpponentRewardProps {
  opponent: CampaignOpponent;
  status: OpponentStatus;
}

export const OpponentReward = ({ opponent, status }: OpponentRewardProps) => {
  const { t: translate } = useTranslation();
  const cardText = useCardText();
  const profile = useProfile();
  const hero = findCardDef(opponent.reward);
  if (!hero) return null;
  const heroName = cardText(hero).name;

  return (
    <div className="flex w-[11cqw] flex-col items-center gap-[0.6cqw]">
      <p className="text-[0.95cqw] tracking-[0.35em] text-tan uppercase">
        {translate('campaign.rewardTitle')}
      </p>
      <div className="relative h-[15.5cqw] w-[8.3cqw]">
        {status !== 'beaten' && (
          <span aria-hidden className="campaign-reward-glow animate-turn-pulse" />
        )}
        <GameCard def={hero} size="fill" lift={false} label={heroName} />
      </div>
      <p className="text-center text-[1.05cqw] leading-tight text-gold-light">{heroName}</p>
      {status === 'beaten' && !!profile && (
        <p className="flex items-center gap-[0.3cqw] text-[0.9cqw] text-lime-300">
          <Check aria-hidden className="size-[1cqw]" />
          {translate('campaign.rewardWon')}
        </p>
      )}
    </div>
  );
};
