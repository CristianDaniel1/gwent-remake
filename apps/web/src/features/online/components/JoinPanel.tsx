import type { DeckList } from '@gwent/engine';
import { ROOM_CODE_LENGTH, type CardMode } from '@gwent/shared';
import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import { useSession } from '@/features/server';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { Button } from '@/shared/ui/Button';
import { FactionShield } from '@/shared/ui/FactionShield';
import { useOnlineStore } from '../store/online.store';
import { ANONYMOUS_ACCOUNT } from '../constants/online';
import { TEXT_INPUT } from '../constants/styles';
import { RoomRulesButton } from './RoomRulesButton';

interface JoinPanelProps {
  deck: DeckList;
}

export const JoinPanel = ({ deck }: JoinPanelProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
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
  const [code, setCode] = useState('');
  const [mutators, setMutators] = useState<string[]>([]);
  const [cardMode, setCardMode] = useState<CardMode>('free');
  const nameId = useId();
  const codeId = useId();
  const playerName = profile?.name ?? (name.trim() || translate('match.you'));
  const roomCode = code.trim().toUpperCase();
  const connecting = phase === 'connecting';
  const codeComplete = roomCode.length === ROOM_CODE_LENGTH;

  useEffect(() => {
    if (accountId) syncAccount(accountId);
  }, [accountId, syncAccount]);

  return (
    <div className="flex flex-col items-center gap-[1.2cqw]">
      {profile ? (
        <p className="text-[1.1cqw]">{translate('account.signedInAs', { name: profile.name })}</p>
      ) : (
        <label htmlFor={nameId} className="flex items-center gap-[0.6cqw] text-[1.1cqw]">
          {translate('online.name')}
          <input
            id={nameId}
            value={name}
            maxLength={40}
            onChange={(event) => setName(event.target.value)}
            className={TEXT_INPUT}
          />
        </label>
      )}
      <p className="flex items-center gap-[0.4cqw] text-[1cqw] text-[tan]">
        <FactionShield faction={deck.faction} className="size-[1.4cqw]" />
        {translate('online.deckInfo', { faction: factionText(deck.faction) })}
      </p>
      <div className="flex gap-[0.8cqw]">
        <Button disabled={connecting} onClick={() => void quickMatch(playerName, deck)}>
          {translate('online.quickMatch')}
        </Button>
        <Button
          disabled={connecting}
          onClick={() => void createRoom(playerName, deck, mutators, cardMode)}
        >
          {translate('online.createRoom')}
        </Button>
      </div>
      <RoomRulesButton
        mutators={mutators}
        cardMode={cardMode}
        hasAccount={!!profile}
        disabled={connecting}
        onChange={setMutators}
        onCardMode={setCardMode}
      />
      <form
        className="flex items-center gap-[0.6cqw]"
        onSubmit={(event) => {
          event.preventDefault();
          void joinRoom(roomCode, playerName, deck);
        }}
      >
        <label htmlFor={codeId} className="text-[1.1cqw]">
          {translate('online.orJoin')}
        </label>
        <input
          id={codeId}
          value={code}
          maxLength={ROOM_CODE_LENGTH}
          autoCapitalize="characters"
          placeholder="ABCDE"
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          className={`${TEXT_INPUT} w-[8cqw] text-center font-mono tracking-widest`}
        />
        <Button type="submit" disabled={connecting || !codeComplete}>
          {translate('online.joinRoom')}
        </Button>
        <Button disabled={connecting || !codeComplete} onClick={() => void watch(roomCode)}>
          {translate('online.watch')}
        </Button>
      </form>
      {error && (
        <p role="alert" className="text-red-300">
          {translate(`online.error.${error}`)}
        </p>
      )}
    </div>
  );
};
