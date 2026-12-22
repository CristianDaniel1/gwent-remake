import { AnimatePresence } from 'motion/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { Board, useGameSounds, useGameStore, useUiStore } from '@/features/game';
import { reportError } from '@/shared/lib/report-error';
import { ROUTES } from '@/shared/constants/routes';
import { EmoteBubble } from './components/EmoteBubble';
import { EmoteMenu } from './components/EmoteMenu';
import { RoomClosedModal } from './components/RoomClosedModal';
import { SpectatorCount } from './components/SpectatorCount';
import { useOnlineStore } from './store/online.store';

export const OnlineGamePage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const match = useGameStore((store) => store.match);
  const clearMatch = useGameStore((store) => store.leave);
  const { room, phase, closedReason, rematch, leave, resume } = useOnlineStore(
    useShallow((store) => ({
      room: store.room,
      phase: store.phase,
      closedReason: store.closedReason,
      rematch: store.rematch,
      leave: store.leave,
      resume: store.resume,
    })),
  );
  const resetUi = useUiStore((store) => store.reset);
  useGameSounds();
  useEffect(() => resetUi, [resetUi]);

  const hasMatch = match?.mode === 'online';
  useEffect(() => {
    if (hasMatch) return;
    const returnToRoom = async () => {
      try {
        const resumed = await resume();
        if (!resumed) await navigate(ROUTES.online, { replace: true });
      } catch (error) {
        reportError('online game: resume', error);
      }
    };
    void returnToRoom();
  }, [hasMatch, resume, navigate]);

  if (match?.mode !== 'online') return null;

  const me = room?.seats[match.human];
  const opponent = room?.seats[match.opponent];
  const spectators = room?.spectators ?? 0;
  const tournamentPath = room?.tournament ? ROUTES.tournament(room.tournament) : null;
  const decidedTournamentMatch = !!tournamentPath && match.state.result !== 'draw';
  const rematchNote = () => {
    if (me?.wantsRematch) return translate('online.rematchWaiting');
    if (opponent?.wantsRematch) return translate('online.rematchOffered', { name: opponent.name });
    return null;
  };
  const endNote = () => {
    const isTournamentDraw = !!tournamentPath && match.state.result === 'draw';
    const notes = [isTournamentDraw && translate('online.tournamentDraw'), rematchNote()];
    return notes.filter(Boolean).join(' ') || null;
  };

  const exitTo = (path: string) => {
    leave();
    clearMatch();
    void navigate(path);
  };

  return (
    <Board
      match={match}
      onPlayAgain={decidedTournamentMatch ? () => exitTo(tournamentPath) : rematch}
      onExit={() => exitTo(tournamentPath ?? ROUTES.menu)}
      playAgainLabel={translate(
        decidedTournamentMatch ? 'online.backToTournament' : 'online.rematch',
      )}
      endNote={endNote()}
      overlay={
        <>
          <EmoteMenu />
          <EmoteBubble player={match.human} position="bottom" name={me?.name ?? ''} />
          <EmoteBubble
            player={match.opponent}
            position="top"
            name={opponent?.name ?? match.opponentName}
          />
          {spectators > 0 && (
            <p className="absolute top-[1%] right-[22%] z-40 rounded border border-gold/40 bg-ink/85 px-[0.6cqw] py-[0.2cqw] text-body upright:top-[47%] upright:right-[1.5%] upright:text-small">
              <SpectatorCount count={spectators} />
            </p>
          )}
          {opponent && !opponent.connected && phase !== 'closed' && (
            <p
              role="status"
              className="absolute top-[1%] left-1/2 z-40 -translate-x-1/2 rounded border border-gold/50 bg-ink/90 px-[1cqw] py-[0.4cqw] text-body-lg upright:top-[8.6%] upright:w-max upright:max-w-[94%]"
            >
              {translate('online.opponentDisconnected', { name: opponent.name })}
            </p>
          )}
          <AnimatePresence>
            {phase === 'closed' && closedReason && (
              <RoomClosedModal
                key="closed"
                title={translate(`online.closed.${closedReason}`)}
                onBack={() => exitTo(tournamentPath ?? ROUTES.online)}
              />
            )}
          </AnimatePresence>
        </>
      }
    />
  );
};
