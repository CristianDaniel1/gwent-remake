import { validateDeck } from '@gwent/engine';
import { Layers, WifiOff } from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { selectCurrentDeck, useDecksStore } from '@/features/deck-builder';
import { ServerOffline, useServerStatus } from '@/features/account';
import { ROUTES } from '@/shared/constants/routes';
import { isDemo } from '@/shared/lib/demo';
import { LoadingState } from '@/shared/ui/LoadingState';
import { PageHeader } from '@/shared/ui/PageHeader';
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
    if (phase === 'playing') void navigate(ROUTES.onlineMatch);
    if (phase === 'watching') void navigate(ROUTES.spectate);
  }, [phase, navigate]);

  const content = () => {
    if (checking) return <LoadingState />;
    if (!online && isDemo()) return <ServerOffline message={translate('online.offline')} />;
    if (!online) {
      return (
        <div className="lobby-card w-[40cqw] max-w-full">
          <span aria-hidden className="lobby-card-icon">
            <WifiOff className="size-[1.6cqw]" />
          </span>
          <p className="text-body-lg">{translate('online.offline')}</p>
        </div>
      );
    }
    if (validateDeck(deck).length) {
      return (
        <div className="lobby-card w-[34cqw] max-w-full">
          <span aria-hidden className="lobby-card-icon">
            <Layers className="size-[1.6cqw]" />
          </span>
          <p className="text-body-lg">{translate('online.needDeck')}</p>
          <Button variant="primary" onClick={() => void navigate(ROUTES.deckBuilder)}>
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
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-[1.8cqw] px-[4cqw] py-[2cqw] upright:justify-start upright:overflow-x-hidden upright:overflow-y-auto upright:px-[1.2cqw] upright:pt-[4.2cqw]">
        <PageHeader
          onBack={() => void navigate(ROUTES.onlineMenu)}
          title={translate('online.title')}
        />
        {content()}
        {online && IDLE_PHASES.has(phase) && <LiveMatches disabled={phase === 'connecting'} />}
      </div>
    </Stage>
  );
};
