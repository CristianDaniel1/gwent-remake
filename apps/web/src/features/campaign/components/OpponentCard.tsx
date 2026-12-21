import { findCardDef, type CampaignOpponent } from '@gwent/engine';
import { Check, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { assets } from '@/shared/lib/assets';
import { cn } from '@/shared/lib/cn';
import { CHALLENGE_NUMERALS } from '../data/campaign';
import { useOpponentText } from '../hooks/useOpponentText';
import type { OpponentStatus } from '../interfaces/campaign';

interface OpponentCardProps {
  opponent: CampaignOpponent;
  index: number;
  status: OpponentStatus;
  selected: boolean;
  onSelect: (id: string) => void;
}

export const OpponentCard = ({
  opponent,
  index,
  status,
  selected,
  onSelect,
}: OpponentCardProps) => {
  const { t: translate } = useTranslation();
  const opponentText = useOpponentText();
  const leader = findCardDef(opponent.leader);
  const name = opponentText(opponent.id, 'name');
  const faceUp = status !== 'locked' && leader;
  const image = faceUp
    ? assets.cardSm(leader.image)
    : assets.icon(`deck_back_${opponent.deck.faction}`);

  return (
    <li className="flex w-[10cqw] flex-col items-center upright:w-1/4">
      <button
        type="button"
        aria-label={name}
        aria-pressed={selected}
        onClick={() => onSelect(opponent.id)}
        className="group flex w-full cursor-pointer flex-col items-center gap-[1cqw] outline-none"
      >
        <span className="relative flex justify-center">
          {status === 'open' && (
            <span aria-hidden className="campaign-card-beacon animate-turn-pulse" />
          )}
          <span
            aria-hidden
            className={cn(
              'campaign-card',
              `campaign-card-${status}`,
              selected && 'campaign-card-selected',
            )}
            style={{ backgroundImage: `url(${image})` }}
          />
          {status === 'beaten' && (
            <span aria-hidden className="campaign-card-badge text-ink gold-coin">
              <Check className="size-[1cqw]" strokeWidth={3} />
            </span>
          )}
          {status === 'locked' && (
            <span
              aria-hidden
              className="campaign-card-badge border-[0.08cqw] border-tan/50 bg-control text-tan"
            >
              <Lock className="size-[0.9cqw]" />
            </span>
          )}
        </span>
        <span
          className={cn(
            'flex flex-col items-center text-center transition-colors [text-shadow:0_0.1cqw_0.25cqw_#000]',
            selected ? 'text-gold-light' : 'text-tan group-hover:text-gold-light',
          )}
        >
          <span className="font-serif text-body tracking-[0.12em]">
            {CHALLENGE_NUMERALS[index] ?? index + 1}
          </span>
          <span className="text-body leading-tight text-balance">{name}</span>
        </span>
      </button>
      {status === 'open' && (
        <span className="mt-[0.3cqw] text-small whitespace-nowrap text-gold">
          {translate('campaign.next')}
        </span>
      )}
    </li>
  );
};
