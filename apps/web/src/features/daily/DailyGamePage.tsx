import { dailyChallenge, dailyDateOf, type DailyChallenge } from '@gwent/shared';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Board, useBotTurn, useGameSounds, useGameStore, useUiStore } from '@/features/game';
import { useDailyResult } from './hooks/useDailyResult';
import { formatScore } from './lib/progress';

export const DailyGamePage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const [challenge] = useState(() => dailyChallenge(dailyDateOf(new Date())));
  const match = useGameStore((store) => store.match);
  const startMatch = useGameStore((store) => store.startMatch);
  const leave = useGameStore((store) => store.leave);
  const resetUi = useUiStore((store) => store.reset);
  useBotTurn();
  useGameSounds();

  const start = useCallback(
    ({ seed, decks, difficulty, mutators }: DailyChallenge) => {
      resetUi();
      startMatch({ seed, decks, difficulty, mutators });
    },
    [resetUi, startMatch],
  );

  useEffect(() => {
    start(challenge);
    return () => {
      leave();
      resetUi();
    };
  }, [challenge, start, leave, resetUi]);

  const local = match?.mode === 'local' && match.origin.kind === 'setup' ? match : null;
  const { score, status } = useDailyResult({ date: challenge.date, attempt: local });

  if (!local) return null;
  const note = [
    score !== null && translate('daily.scoreNote', { score: formatScore(score) }),
    status !== 'idle' && translate(`daily.status.${status}`),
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
