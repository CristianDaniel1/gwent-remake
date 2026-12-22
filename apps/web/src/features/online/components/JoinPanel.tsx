import type { DeckList } from '@gwent/engine';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import type { CardMode } from '@gwent/shared';
import { DoorOpen, Swords } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import { useSession } from '@/features/account';
import { Button } from '@/shared/ui/Button';
import { LobbyCard } from '@/shared/ui/LobbyCard';
import { useOnlineStore } from '../store/online.store';
import { ANONYMOUS_ACCOUNT } from '../constants/online';
import { JoinRoomCard } from './JoinRoomCard';
import { PlayerStrip } from './PlayerStrip';
import { RoomRulesButton } from './RoomRulesButton';

interface JoinPanelProps {
  deck: DeckList;
}

export const JoinPanel = ({ deck }: JoinPanelProps) => {
  const { t: translate } = useTranslation();
  const session = useSession();
  const profile = session.data ?? null;
  const accountId = session.isSuccess ? (profile?.id ?? ANONYMOUS_ACCOUNT) : undefined;
  const { phase, error, createRoom, joinRoom, quickMatch, watch, syncAccount } = useOnlineStore(
    useShallow((store) => ({
      phase: store.phase,
      error: store.error,
      createRoom: store.createRoom,
      joinRoom: store.joinRoom,
      quickMatch: store.quickMatch,
      watch: store.watch,
      syncAccount: store.syncAccount,
    })),
  );
  const [name, setName] = useState('');
  const [mutators, setMutators] = useState<string[]>([]);
  const [cardMode, setCardMode] = useState<CardMode>('free');
  const playerName = profile?.name ?? (name.trim() || translate('match.you'));
  const connecting = phase === 'connecting';

  useEffect(() => {
    if (accountId) syncAccount(accountId);
  }, [accountId, syncAccount]);

  return (
    <div className="flex flex-col items-center gap-[1.6cqw] upright:w-full">
      <PlayerStrip
        faction={deck.faction}
        profileName={profile?.name}
        name={name}
        onName={setName}
      />
      <div className="grid w-[72cqw] grid-cols-3 gap-[1.6cqw] upright:w-full upright:grid-cols-1">
        <LobbyCard
          icon={Swords}
          title={translate('online.quickMatch')}
          hint={translate('online.quickMatchHint')}
        >
          <Button
            variant="primary"
            disabled={connecting}
            onClick={() => void quickMatch({ name: playerName, deck })}
          >
            {translate('online.findMatch')}
          </Button>
        </LobbyCard>
        <LobbyCard
          icon={DoorOpen}
          title={translate('online.createRoom')}
          hint={translate('online.createRoomHint')}
        >
          <RoomRulesButton
            mutators={mutators}
            cardMode={cardMode}
            hasAccount={!!profile}
            disabled={connecting}
            onChange={setMutators}
            onCardMode={setCardMode}
          />
          <Button
            variant="primary"
            disabled={connecting}
            onClick={() => void createRoom({ name: playerName, deck, mutators, cardMode })}
          >
            {translate('online.createRoom')}
          </Button>
        </LobbyCard>
        <JoinRoomCard
          disabled={connecting}
          onJoin={(code) => void joinRoom({ code, name: playerName, deck })}
          onWatch={(code) => void watch(code)}
        />
      </div>
      {error && (
        <ErrorMessage className="text-body">{translate(`online.error.${error}`)}</ErrorMessage>
      )}
    </div>
  );
};
