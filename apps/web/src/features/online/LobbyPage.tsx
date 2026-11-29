import { validateDeck } from '@gwent/engine';
import { Layers, WifiOff } from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { selectCurrentDeck, useDecksStore } from '@/features/deck-builder';
import { useServerStatus } from '@/features/server';
import { ONLINE_MENU_PATH } from '@/shared/constants/routes';
import { BackButton } from '@/shared/ui/BackButton';
import { Button } from '@/shared/ui/Button';
import { Stage } from '@/shared/ui/Stage';
import { JoinPanel } from './components/JoinPanel';
import { LiveMatches } from './components/LiveMatches';
import { RoomCodePanel } from './components/RoomCodePanel';
import { SearchingPanel } from './components/SearchingPanel';
import { useOnlineStore } from './store/online.store';
import { IDLE_PHASES } from './data/phases';

export const LobbyPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const deck = useDecksStore(selectCurrentDeck);
  const { online, checking } = useServerStatus();
  const { phase, room, cancelSearch, leave, resume } = useOnlineStore(
    useShallow((store) => ({
      phase: store.phase,
      room: store.room,
      cancelSearch: store.cancelSearch,
      leave: store.leave,
      resume: store.resume,
    })),
  );

  useEffect(() => void resume(), [resume]);
  useEffect(() => {
    if (phase === 'playing') void navigate('/online/game');
    if (phase === 'watching') void navigate('/online/watch');
  }, [phase, navigate]);

  const content = () => {
    if (checking) return null;
    if (!online) {
      return (
        <div className="lobby-card w-[40cqw]">
          <span aria-hidden className="lobby-card-icon">
            <WifiOff className="size-[1.6cqw]" />
          </span>
          <p className="text-[1.1cqw]">{translate('online.offline')}</p>
        </div>
      );
    }
    if (validateDeck(deck).length) {
      return (
        <div className="lobby-card w-[34cqw]">
          <span aria-hidden className="lobby-card-icon">
            <Layers className="size-[1.6cqw]" />
          </span>
          <p className="text-[1.1cqw]">{translate('online.needDeck')}</p>
          <Button onClick={() => void navigate('/deck-builder')}>
            {translate('online.toDeckBuilder')}
          </Button>
        </div>
      );
    }
    if (phase === 'searching') return <SearchingPanel onCancel={cancelSearch} />;
    if (phase === 'waiting' && room)
      return (
        <RoomCodePanel
          code={room.code}
          mutators={room.mutators}
          cardMode={room.cardMode}
          onCancel={leave}
        />
      );
    return <JoinPanel deck={deck} />;
  };

  return (
    <Stage scene="online">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(0,0,0,0.5),rgba(0,0,0,0.9)_80%)]"
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-[1.8cqw] px-[4cqw] py-[2cqw]">
        <BackButton onClick={() => void navigate(ONLINE_MENU_PATH)} />
        <h1 className="text-[2.4cqw] text-gold">{translate('online.title')}</h1>
        {content()}
        {online && IDLE_PHASES.has(phase) && <LiveMatches disabled={phase === 'connecting'} />}
      </div>
    </Stage>
  );
};
