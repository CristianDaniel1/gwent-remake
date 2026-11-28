import { findCardDef, type CampaignOpponent } from '@gwent/engine';
import { Check, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { assets } from '@/shared/lib/assets';
import { cn } from '@/shared/lib/cn';
import { CHALLENGE_NUMERALS } from '../data/campaign';
import { useOpponentText } from '../hooks/useOpponentText';
import type { OpponentStatus } from '../interfaces/campaign';

interface OpponentMedallionProps {
  opponent: CampaignOpponent;
  index: number;
  status: OpponentStatus;
  selected: boolean;
  onSelect: (id: string) => void;
}

export const OpponentMedallion = ({
  opponent,
  index,
  status,
  selected,
  onSelect,
}: OpponentMedallionProps) => {
  const { t: translate } = useTranslation();
  const opponentText = useOpponentText();
  const leader = findCardDef(opponent.leader);
  const name = opponentText(opponent.id, 'name');

  return (
    <li className="flex w-[8cqw] flex-col items-center">
      <button
        type="button"
        aria-label={name}
        aria-pressed={selected}
        title={name}
        onClick={() => onSelect(opponent.id)}
        className="group flex cursor-pointer flex-col items-center outline-none"
      >
        <span className="relative flex size-[7.4cqw] items-center justify-center">
          {status === 'open' && (
            <span aria-hidden className="campaign-medallion-beacon animate-turn-pulse" />
          )}
          <span
            className={cn(
              'campaign-medallion',
              `campaign-medallion-${status}`,
              selected && 'campaign-medallion-selected',
            )}
          >
            {leader && (
              <span
                aria-hidden
                className="campaign-medallion-portrait"
                style={{ backgroundImage: `url(${assets.cardLg(leader.image)})` }}
              />
            )}
          </span>
          {status === 'beaten' && (
            <span aria-hidden className="campaign-medallion-badge">
              <Check className="size-[0.9cqw]" strokeWidth={3} />
            </span>
          )}
          {status === 'locked' && (
            <Lock aria-hidden className="absolute size-[1.6cqw] text-parchment/70" />
          )}
        </span>
        <span
          className={cn(
            'font-serif text-[1.15cqw] tracking-[0.15em] transition-colors',
            selected ? 'text-gold' : 'text-tan/80 group-hover:text-gold-light',
          )}
        >
          {CHALLENGE_NUMERALS[index] ?? index + 1}
        </span>
      </button>
      {status === 'open' && (
        <span className="mt-[0.2cqw] text-[0.8cqw] tracking-[0.2em] whitespace-nowrap text-gold/90 uppercase">
          {translate('campaign.next')}
        </span>
      )}
    </li>
  );
};
