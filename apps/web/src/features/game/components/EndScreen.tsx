import { findCardDef } from '@gwent/engine';
import { m } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { sfx } from '@/shared/audio/audio-manager';
import { useDialogFocus } from '@/shared/hooks/useDialogFocus';
import { useCardText } from '@/shared/i18n/useCardText';
import { useUnlockNotes } from '@/shared/i18n/useUnlockNotes';
import { assets } from '@/shared/lib/assets';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { useMatchRecording } from '../hooks/useMatchRecording';
import type { BoardMatch } from '../interfaces/match';
import { outcomeFor } from '../lib/outcome';
import { RoundScores } from './RoundScores';
import { OUTCOME_SOUNDS } from '../data/sounds';

interface EndScreenProps {
  match: BoardMatch;
  opponentName: string;
  note: string | null;
  playAgainLabel: string;
  menuLabel: string;
  onPlayAgain: () => void;
  onMenu: () => void;
  onWatchReplay?: (() => void) | undefined;
}

export const EndScreen = ({
  match,
  opponentName,
  note,
  playAgainLabel,
  menuLabel,
  onPlayAgain,
  onMenu,
  onWatchReplay,
}: EndScreenProps) => {
  const { t: translate } = useTranslation();
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(dialogRef);
  const recording = useMatchRecording(match);
  const cardText = useCardText();
  const unlockNotes = useUnlockNotes();
  const rewardDef = recording.reward === undefined ? undefined : findCardDef(recording.reward);
  const heroDef =
    recording.campaignReward === undefined ? undefined : findCardDef(recording.campaignReward);
  const { state, human, opponent } = match;
  const outcome = outcomeFor(state.result, human);
  useEffect(() => sfx.play(OUTCOME_SOUNDS[outcome]), [outcome]);

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      aria-label={translate(`match.end.${outcome}`)}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-[1.5cqw] bg-black/85 outline-none upright:px-[1.5cqw] upright:text-center"
    >
      <div
        aria-hidden
        className="h-[14cqw] w-[30cqw] max-w-full bg-contain bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${assets.icon(`end_${outcome}`)})` }}
      />
      <h2 className="page-title text-[3cqw]">{translate(`match.end.${outcome}`)}</h2>
      <RoundScores
        history={state.roundHistory}
        players={[
          { id: human, name: translate('match.you') },
          { id: opponent, name: opponentName },
        ]}
      />
      {recording.status !== 'idle' && (
        <p
          role="status"
          className={cn('text-body', recording.status === 'saved' ? 'text-success' : 'text-tan')}
        >
          {translate(`record.${recording.status}`)}
        </p>
      )}
      {rewardDef && (
        <p role="status" className="text-lead text-gold-light">
          {translate('rewardCard', { card: cardText(rewardDef).name })}
        </p>
      )}
      {heroDef && (
        <p role="status" className="text-lead text-gold-light">
          {translate('campaign.heroReward', { card: cardText(heroDef).name })}
        </p>
      )}
      {unlockNotes(recording.achievements).map((unlock) => (
        <p key={unlock} role="status" className="text-lead text-gold-light">
          {unlock}
        </p>
      ))}
      {note && (
        <p role="status" className="text-body text-tan">
          {note}
        </p>
      )}
      <div className="flex gap-[1.4cqw] upright:flex-col upright:items-stretch upright:gap-[1cqw]">
        <Button variant="primary" onClick={onPlayAgain}>
          {playAgainLabel}
        </Button>
        {onWatchReplay && <Button onClick={onWatchReplay}>{translate('replay.watch')}</Button>}
        <Button onClick={onMenu}>{menuLabel}</Button>
      </div>
    </m.div>
  );
};
