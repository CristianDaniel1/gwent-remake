import { findCampaignOpponent } from '@gwent/engine';
import { Navigate, useParams } from 'react-router';
import { useGameStore } from '@/features/game';
import { ROUTES } from '@/shared/constants/routes';
import { CampaignMatch } from './components/CampaignMatch';
import { useCampaignDeck } from './hooks/useCampaignDeck';

export const CampaignGamePage = () => {
  const params = useParams();
  const { isReady, loading } = useCampaignDeck();
  const hasStarted = useGameStore((store) => store.match?.mode === 'local');
  const opponent = findCampaignOpponent(params.id ?? '');
  if (!opponent) return <Navigate to={ROUTES.campaign} replace />;
  if (!hasStarted && loading) return null;
  if (!hasStarted && !isReady)
    return <Navigate to={ROUTES.campaignDeckBuilder(opponent.id)} replace />;
  return <CampaignMatch opponent={opponent} />;
};
