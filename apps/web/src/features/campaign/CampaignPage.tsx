import { findCampaignOpponent } from '@gwent/engine';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { LoadingState } from '@/shared/ui/LoadingState';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Stage } from '@/shared/ui/Stage';
import { ROUTES } from '@/shared/constants/routes';
import { CampaignHeader } from './components/CampaignHeader';
import { CampaignTrail } from './components/CampaignTrail';
import { OpponentDetails } from './components/OpponentDetails';
import { useBeatenOpponents } from './hooks/useBeatenOpponents';
import { nextOpponentId, opponentStatus } from './lib/campaign-status';

export const CampaignPage = () => {
  const navigate = useNavigate();
  const { beaten, loading } = useBeatenOpponents();
  const [pickedId, setPickedId] = useState<string>();
  const selected = findCampaignOpponent(pickedId ?? nextOpponentId(beaten));

  return (
    <Stage scene="campaign">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(0,0,0,0.35),rgba(0,0,0,0.9)_80%)]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[28%] bg-gradient-to-b from-black/80 to-transparent"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black via-black/85 to-transparent"
      />
      <div className="absolute inset-0 flex flex-col items-center px-[4cqw] pt-[2cqw] pb-[2.2cqw] upright:overflow-x-hidden upright:overflow-y-auto upright:px-[1.2cqw] upright:pt-[4.2cqw]">
        <PageHeader onBack={() => void navigate(ROUTES.menu)} />
        <CampaignHeader beaten={beaten.size} />
        {loading ? (
          <LoadingState />
        ) : (
          <>
            <CampaignTrail beaten={beaten} selectedId={selected?.id ?? ''} onSelect={setPickedId} />
            {selected && (
              <OpponentDetails opponent={selected} status={opponentStatus(selected.id, beaten)} />
            )}
          </>
        )}
      </div>
    </Stage>
  );
};
