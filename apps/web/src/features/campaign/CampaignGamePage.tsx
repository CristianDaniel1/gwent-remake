import { findCampaignOpponent } from '@gwent/engine';
import { Navigate, useParams } from 'react-router';
import { CampaignMatch } from './components/CampaignMatch';

export const CampaignGamePage = () => {
  const params = useParams();
  const opponent = findCampaignOpponent(params.id ?? '');
  if (!opponent) return <Navigate to="/campaign" replace />;
  return <CampaignMatch opponent={opponent} />;
};
