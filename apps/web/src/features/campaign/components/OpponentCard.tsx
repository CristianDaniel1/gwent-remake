import { findCardDef, type CampaignOpponent } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { mutatorText } from '@/shared/i18n/mutator-text';
import { useCardText } from '@/shared/i18n/useCardText';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { FactionShield } from '@/shared/ui/FactionShield';
import { GameCard } from '@/shared/ui/GameCard';
import { useOpponentText } from '../hooks/useOpponentText';
import type { OpponentStatus } from '../interfaces/campaign';

interface OpponentCardProps {
  opponent: CampaignOpponent;
  status: OpponentStatus;
}

export const OpponentCard = ({ opponent, status }: OpponentCardProps) => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const cardText = useCardText();
  const opponentText = useOpponentText();
  const hero = findCardDef(opponent.reward);
  const name = opponentText(opponent.id, 'name');
  const rules = opponent.mutators.map((id) => mutatorText(translate, id).name);

  return (
    <li
      aria-label={name}
      className={cn(
        'flex w-[34cqw] items-center gap-[1cqw] rounded border bg-ink/75 p-[0.8cqw]',
        status === 'locked' ? 'border-gold/15 opacity-60' : 'border-gold/40',
      )}
    >
      <div className="h-[8.5cqw] w-[4.5cqw] shrink-0">
        {hero && <GameCard def={hero} size="fill" lift={false} label={cardText(hero).name} />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-[0.25cqw]">
        <h2 className="flex items-center gap-[0.4cqw] text-[1.2cqw] text-gold">
          <FactionShield faction={opponent.deck.faction} className="size-[1.4cqw]" />
          {name}
        </h2>
        <p className="text-[0.9cqw] text-[tan] italic">{opponentText(opponent.id, 'intro')}</p>
        <p className="text-[0.85cqw]">
          {translate(`difficulty.${opponent.difficulty}`)}
          {!!rules.length && ` · ${rules.join(', ')}`}
        </p>
        {hero && (
          <p className="text-[0.85cqw]">
            {translate('campaign.reward', { card: cardText(hero).name })}
          </p>
        )}
        <div className="flex items-center gap-[0.6cqw]">
          {status === 'beaten' && (
            <span className="text-[0.95cqw] text-lime-300">{translate('campaign.beaten')}</span>
          )}
          {status === 'locked' ? (
            <span className="text-[0.95cqw]">{translate('campaign.locked')}</span>
          ) : (
            <Button onClick={() => void navigate(`/campaign/${opponent.id}`)}>
              {translate(status === 'beaten' ? 'campaign.rematch' : 'campaign.challenge')}
            </Button>
          )}
        </div>
      </div>
    </li>
  );
};
