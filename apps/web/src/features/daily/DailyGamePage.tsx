import { findCardDef } from '@gwent/engine';
import { dailyChallenge, dailyDateOf, type DailyChallenge } from '@gwent/shared';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Board, useBotTurn, useGameSounds, useGameStore, useUiStore } from '@/features/game';
import { useCardText } from '@/shared/i18n/useCardText';
import { useUnlockNotes } from '@/shared/i18n/useUnlockNotes';
import { useDailyResult } from './hooks/useDailyResult';
import { formatScore } from './lib/progress';

export const DailyGamePage = () => {
  const { t: translate } = useTranslation();
  const cardText = useCardText();
  const unlockNotes = useUnlockNotes();
  const navigate = useNavigate();
  const [challenge] = useState(() => dailyChallenge(dailyDateOf(new Date())));
  const match = useGameStore((store) => store.match);
  const startDaily = useGameStore((store) => store.startDaily);
  const leave = useGameStore((store) => store.leave);
  const resetUi = useUiStore((store) => store.reset);
  useBotTurn();
  useGameSounds();

  const start = useCallback(
    ({ seed, decks, difficulty, mutators }: DailyChallenge) => {
      resetUi();
      startDaily({ seed, decks, difficulty, mutators });
    },
    [resetUi, startDaily],
  );

  useEffect(() => {
    start(challenge);
    return () => {
      leave();
      resetUi();
    };
  }, [challenge, start, leave, resetUi]);

  const local = match?.mode === 'local' && match.origin.kind === 'daily' ? match : null;
  const { score, status, reward, achievements } = useDailyResult({
    date: challenge.date,
    attempt: local,
  });
  const rewardDef = reward === undefined ? undefined : findCardDef(reward);

  if (!local) return null;
  const note = [
    score !== null && translate('daily.scoreNote', { score: formatScore(score) }),
    status !== 'idle' && translate(`daily.status.${status}`),
    rewardDef && translate('rewardCard', { card: cardText(rewardDef).name }),
    ...unlockNotes(achievements),
  ].filter(Boolean);

  return (
    <Board
      match={local}
      onPlayAgain={() => start(challenge)}
      onExit={() => void navigate('/daily')}
      playAgainLabel={translate('daily.retry')}
      menuLabel={translate('daily.backToDaily')}
      endNote={note.join(' · ')}
    />
  );
};
