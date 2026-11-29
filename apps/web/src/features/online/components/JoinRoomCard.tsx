import { ROOM_CODE_LENGTH } from '@gwent/shared';
import { Eye, KeyRound } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { LobbyCard } from '@/shared/ui/LobbyCard';

interface JoinRoomCardProps {
  disabled: boolean;
  onJoin: (code: string) => void;
  onWatch: (code: string) => void;
}

export const JoinRoomCard = ({ disabled, onJoin, onWatch }: JoinRoomCardProps) => {
  const { t: translate } = useTranslation();
  const codeId = useId();
  const [code, setCode] = useState('');
  const roomCode = code.trim().toUpperCase();
  const blocked = disabled || roomCode.length !== ROOM_CODE_LENGTH;

  return (
    <LobbyCard
      icon={KeyRound}
      title={translate('online.joinTitle')}
      hint={translate('online.joinHint')}
    >
      <form
        className="flex w-full flex-col items-center gap-[0.8cqw]"
        onSubmit={(event) => {
          event.preventDefault();
          if (!blocked) onJoin(roomCode);
        }}
      >
        <label htmlFor={codeId} className="sr-only">
          {translate('online.friendCode')}
        </label>
        <input
          id={codeId}
          value={code}
          maxLength={ROOM_CODE_LENGTH}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="ABCDE"
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          className="lobby-code-input"
        />
        <Button type="submit" disabled={blocked}>
          {translate('online.joinRoom')}
        </Button>
        <button
          type="button"
          disabled={blocked}
          onClick={() => onWatch(roomCode)}
          className="lobby-link text-[1cqw]"
        >
          <Eye aria-hidden className="size-[1.1cqw]" />
          {translate('online.watch')}
        </button>
      </form>
    </LobbyCard>
  );
};
