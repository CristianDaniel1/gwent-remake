import type { CampaignOpponent } from '@gwent/engine';
import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { selectDeckOf, useDecksStore } from '@/features/deck-builder';
import {
  Board,
  randomSeed,
  useBotTurn,
  useGameSounds,
  useGameStore,
  useUiStore,
} from '@/features/game';
import { useProfile } from '@/features/account';
import { useOpponentText } from '../hooks/useOpponentText';
import { useCampaignStore } from '../store/campaign.store';

interface CampaignMatchProps {
  opponent: CampaignOpponent;
}

export const CampaignMatch = ({ opponent }: CampaignMatchProps) => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const opponentText = useOpponentText();
  const match = useGameStore((store) => store.match);
  const startMatch = useGameStore((store) => store.startMatch);
  const leave = useGameStore((store) => store.leave);
  const resetUi = useUiStore((store) => store.reset);
  const markBeaten = useCampaignStore((store) => store.markBeaten);
  const hasAccount = !!useProfile();
  useBotTurn();
  useGameSounds();

  const start = () => {
    resetUi();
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
  // The account is read when the match starts: losing it mid-match must not restart the match.
  const startOnOpen = useEffectEvent(start);

  useEffect(() => {
    startOnOpen();
    return () => {
      leave();
      resetUi();
    };
  }, [opponent, leave, resetUi]);

  const result = match?.state.result;
  useEffect(() => {
    if (result === 'p1') markBeaten(opponent.id);
  }, [result, opponent.id, markBeaten]);

  if (match?.mode !== 'local') return null;
  const line = result === 'p1' ? 'playerWins' : 'playerLoses';
  return (
    <Board
      match={match}
      onPlayAgain={start}
      onExit={() => void navigate('/campaign')}
      menuLabel={translate('campaign.back')}
      endNote={result ? opponentText(opponent.id, line) : null}
    />
  );
};
