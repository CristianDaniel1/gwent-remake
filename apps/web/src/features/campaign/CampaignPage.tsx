import { CAMPAIGN_OPPONENTS } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useAccount } from '@/features/server';
import { BackButton } from '@/shared/ui/BackButton';
import { Stage } from '@/shared/ui/Stage';
import { OpponentCard } from './components/OpponentCard';
import { useBeatenOpponents } from './hooks/useBeatenOpponents';
import { opponentStatus } from './lib/campaign-status';

export const CampaignPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { profile, checking } = useAccount();
  const { beaten, loading } = useBeatenOpponents();

  return (
    <Stage scene="history">
      <div className="absolute inset-0 flex flex-col items-center gap-[1.2cqw] overflow-y-auto bg-black/80 px-[4cqw] py-[3cqw]">
        <BackButton onClick={() => void navigate('/')} />
        <h1 className="text-[2.4cqw] text-gold">{translate('campaign.title')}</h1>
        <p className="max-w-[55cqw] text-center text-[1cqw] text-[tan]">
          {translate('campaign.intro')}
        </p>
        {!checking && !profile && (
          <p className="max-w-[55cqw] text-center text-[1cqw]">{translate('campaign.noAccount')}</p>
        )}
        <p className="text-[1.1cqw] text-gold-light">
          {translate('campaign.progress', {
            beaten: beaten.size,
            total: CAMPAIGN_OPPONENTS.length,
          })}
        </p>
        {!loading && (
          <ol className="grid grid-cols-2 gap-[0.8cqw]">
            {CAMPAIGN_OPPONENTS.map((opponent) => (
              <OpponentCard
                key={opponent.id}
                opponent={opponent}
                status={opponentStatus(opponent.id, beaten)}
              />
            ))}
          </ol>
        )}
      </div>
    </Stage>
  );
};
