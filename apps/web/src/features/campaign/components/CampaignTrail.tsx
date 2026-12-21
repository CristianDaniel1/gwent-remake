import { CAMPAIGN_OPPONENTS } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { nextOpponentId, opponentStatus } from '../lib/campaign-status';
import { OpponentCard } from './OpponentCard';

interface CampaignTrailProps {
  beaten: ReadonlySet<string>;
  selectedId: string;
  onSelect: (id: string) => void;
}

const trailProgress = (beaten: ReadonlySet<string>) => {
  const next = CAMPAIGN_OPPONENTS.findIndex((opponent) => opponent.id === nextOpponentId(beaten));
  const reached = beaten.size >= CAMPAIGN_OPPONENTS.length ? CAMPAIGN_OPPONENTS.length - 1 : next;
  return Math.max(0, reached) / Math.max(1, CAMPAIGN_OPPONENTS.length - 1);
};

export const CampaignTrail = ({ beaten, selectedId, onSelect }: CampaignTrailProps) => {
  const { t: translate } = useTranslation();
  return (
    <div className="relative my-auto w-[86cqw] upright:my-[0.8cqw] upright:w-full">
      <div
        aria-hidden
        className="campaign-trail-line absolute inset-x-[5cqw] top-[4.6cqw] upright:hidden"
      >
        <div
          className="campaign-trail-progress h-full"
          style={{ width: `${trailProgress(beaten) * 100}%` }}
        />
      </div>
      <ol
        aria-label={translate('campaign.trail')}
        className="relative flex justify-between upright:flex-wrap upright:justify-center upright:gap-y-[1cqw]"
      >
        {CAMPAIGN_OPPONENTS.map((opponent, index) => (
          <OpponentCard
            key={opponent.id}
            opponent={opponent}
            index={index}
            status={opponentStatus(opponent.id, beaten)}
            selected={opponent.id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </ol>
    </div>
  );
};
