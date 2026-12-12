import { opponentOf, type PlayerId } from '@gwent/engine';
import { AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { Board, useUiStore, type ReadOnlyMatch } from '@/features/game';
import { assets } from '@/shared/lib/assets';
import { Button } from '@/shared/ui/Button';
import { Stage } from '@/shared/ui/Stage';
import { WaitingStatus } from '@/shared/ui/WaitingStatus';
import { ROUTES } from '@/shared/constants/routes';
import { EmoteBubble } from './components/EmoteBubble';
import { RoomClosedModal } from './components/RoomClosedModal';
import { SpectatorBar } from './components/SpectatorBar';
import { useSpectatorSounds } from './hooks/useSpectatorSounds';
import { useOnlineStore } from './store/online.store';

export const SpectatePage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { phase, room, watched, leave } = useOnlineStore(
    useShallow((store) => ({
      phase: store.phase,
      room: store.room,
      watched: store.watched,
      leave: store.leave,
    })),
  );
  const resetUi = useUiStore((store) => store.reset);
  const [bottom, setBottom] = useState<PlayerId>('p1');
  const other = opponentOf(bottom);
  useSpectatorSounds(watched, bottom);

  useEffect(() => {
    if (phase !== 'watching' && phase !== 'closed') void navigate(ROUTES.online, { replace: true });
  }, [phase, navigate]);
  useEffect(() => resetUi(), [resetUi, bottom]);

  const exit = () => {
    leave();
    void navigate(ROUTES.online);
  };
  const names: Record<PlayerId, string> = {
    p1: room?.seats.p1?.name ?? '',
    p2: room?.seats.p2?.name ?? '',
  };

  const overlay = (
    <>
      <SpectatorBar
        spectators={room?.spectators ?? 1}
        otherName={names[other]}
        onSwapSides={() => setBottom(other)}
      />
      <EmoteBubble player={bottom} position="bottom" name={names[bottom]} />
      <EmoteBubble player={other} position="top" name={names[other]} />
      <AnimatePresence>
        {phase === 'closed' && (
          <RoomClosedModal key="closed" title={translate('online.watchClosed')} onBack={exit} />
        )}
      </AnimatePresence>
    </>
  );

  if (!watched) {
    return (
      <Stage background={assets.board()}>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-[1cqw] bg-black/80 text-lead">
          <WaitingStatus text={translate('online.waitingStart')} />
          <Button onClick={exit}>{translate('online.stopWatching')}</Button>
        </div>
        {overlay}
      </Stage>
    );
  }

  const match: ReadOnlyMatch = {
    mode: 'spectate',
    state: watched.state,
    human: bottom,
    opponent: other,
    humanName: names[bottom],
    opponentName: names[other],
  };
  return <Board match={match} onPlayAgain={() => undefined} onExit={exit} overlay={overlay} />;
};
