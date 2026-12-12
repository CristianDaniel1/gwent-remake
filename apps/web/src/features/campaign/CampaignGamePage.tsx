import { findCampaignOpponent } from '@gwent/engine';
import { Navigate, useParams } from 'react-router';
import { useGameStore } from '@/features/game';
import { ROUTES } from '@/shared/constants/routes';
import { CampaignMatch } from './components/CampaignMatch';
import { useCampaignDeck } from './hooks/useCampaignDeck';

export const CampaignGamePage = () => {
  const params = useParams();
  const { isReady, loading } = useCampaignDeck();
  // The deck is checked only before the match: losing the account mid-match must not end it.
  const playing = useGameStore((store) => store.match?.mode === 'local');
  const opponent = findCampaignOpponent(params.id ?? '');
  if (!opponent) return <Navigate to={ROUTES.campaign} replace />;
  if (!playing && loading) return null;
  if (!playing && !isReady)
    return <Navigate to={ROUTES.campaignDeckBuilder(opponent.id)} replace />;
  return <CampaignMatch opponent={opponent} />;
};
