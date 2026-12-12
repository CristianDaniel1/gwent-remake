import { findCardDef } from '@gwent/engine';
import { dailyChallenge, dailyDateOf } from '@gwent/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Board, useGameStore, useLocalMatch } from '@/features/game';
import { ROUTES } from '@/shared/constants/routes';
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
  const startDaily = useGameStore((store) => store.startDaily);
  const { seed, decks, difficulty, mutators } = challenge;
  const { match, restart } = useLocalMatch({
    start: () => startDaily({ seed, decks, difficulty, mutators }),
  });

  const local = match?.origin.kind === 'daily' ? match : null;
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
      onPlayAgain={() => restart()}
      onExit={() => void navigate(ROUTES.daily)}
      playAgainLabel={translate('daily.retry')}
      menuLabel={translate('daily.backToDaily')}
      endNote={note.join(' · ')}
    />
  );
};
