import { CAMPAIGN_OPPONENTS } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { nextOpponentId, opponentStatus } from '../lib/campaign-status';
import { OpponentMedallion } from './OpponentMedallion';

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
    <div className="relative mt-[1.6cqw] w-[84cqw]">
      <div aria-hidden className="campaign-trail-line absolute inset-x-[4cqw] top-[3.7cqw]">
        <div
          className="campaign-trail-progress h-full"
          style={{ width: `${trailProgress(beaten) * 100}%` }}
        />
      </div>
      <ol aria-label={translate('campaign.trail')} className="relative flex justify-between">
        {CAMPAIGN_OPPONENTS.map((opponent, index) => (
          <OpponentMedallion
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
