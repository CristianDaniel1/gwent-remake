import { findCampaignOpponent } from '@gwent/engine';
import { Navigate, useParams } from 'react-router';
import { CampaignMatch } from './components/CampaignMatch';
import { useCampaignDeck } from './hooks/useCampaignDeck';
import { campaignDeckPath } from './lib/campaign-paths';

export const CampaignGamePage = () => {
  const params = useParams();
  const { isReady, loading } = useCampaignDeck();
  const opponent = findCampaignOpponent(params.id ?? '');
  if (!opponent) return <Navigate to="/campaign" replace />;
  if (loading) return null;
  if (!isReady) return <Navigate to={campaignDeckPath(opponent.id)} replace />;
  return <CampaignMatch opponent={opponent} />;
};
