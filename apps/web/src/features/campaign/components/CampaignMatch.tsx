import type { CampaignOpponent } from '@gwent/engine';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { selectDeckOf, useDecksStore } from '@/features/deck-builder';
import { useProfile } from '@/features/account';
import { Board, randomSeed, useGameStore, useLocalMatch } from '@/features/game';
import { ROUTES } from '@/shared/constants/routes';
import { useOpponentText } from '../hooks/useOpponentText';
import { useCampaignStore } from '../store/campaign.store';

interface CampaignMatchProps {
  opponent: CampaignOpponent;
}

export const CampaignMatch = ({ opponent }: CampaignMatchProps) => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const opponentText = useOpponentText();
  const startMatch = useGameStore((store) => store.startMatch);
  const markBeaten = useCampaignStore((store) => store.markBeaten);
  const hasAccount = !!useProfile();

  // The account is read when the match starts: losing it mid-match must not restart the match.
  const start = () => {
    const deck = selectDeckOf(hasAccount ? 'owned' : 'free')(useDecksStore.getState());
    startMatch({
      seed: randomSeed(),
      decks: { p1: deck, p2: opponent.deck },
      difficulty: opponent.difficulty,
      mutators: opponent.mutators,
      personality: opponent.personality,
      campaignOpponent: opponent.id,
    });
  };
  const { match, restart } = useLocalMatch({ start, restartKey: opponent });

  const result = match?.state.result;
  useEffect(() => {
    if (result === 'p1') markBeaten(opponent.id);
  }, [result, opponent.id, markBeaten]);

  if (!match) return null;
  const line = result === 'p1' ? 'playerWins' : 'playerLoses';
  return (
    <Board
      match={match}
      onPlayAgain={() => restart()}
      onExit={() => void navigate(ROUTES.campaign)}
      menuLabel={translate('campaign.back')}
      endNote={result ? opponentText(opponent.id, line) : null}
    />
  );
};
