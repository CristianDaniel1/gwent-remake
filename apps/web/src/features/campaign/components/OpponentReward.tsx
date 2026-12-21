import { findCardDef, type CampaignOpponent } from '@gwent/engine';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '@/features/account';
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
  const won = status === 'beaten' && !!profile;

  return (
    <div className="flex w-[21cqw] shrink-0 items-center gap-[1.6cqw] upright:w-full upright:justify-center">
      <div className="relative h-[17cqw] w-[9cqw] shrink-0 upright:h-[8.5cqw] upright:w-[4.5cqw]">
        {status !== 'beaten' && <span aria-hidden className="reward-glow animate-turn-pulse" />}
        <GameCard def={hero} size="fill" label={heroName} />
      </div>
      <div className="flex min-w-0 flex-col gap-[0.4cqw]">
        <p className="eyebrow">{translate('campaign.rewardTitle')}</p>
        <p className="font-display text-[1.5cqw] leading-tight text-gold-light">{heroName}</p>
        {won ? (
          <p className="flex items-center gap-[0.3cqw] text-body text-success">
            <Check aria-hidden className="size-[1cqw]" />
            {translate('campaign.rewardWon')}
          </p>
        ) : (
          !!profile && <p className="text-body text-tan">{translate('campaign.rewardHint')}</p>
        )}
      </div>
    </div>
  );
};
