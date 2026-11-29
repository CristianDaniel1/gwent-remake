import { ROOM_CODE_LENGTH } from '@gwent/shared';
import { Eye, KeyRound } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { CodeInput } from '@/shared/ui/CodeInput';
import { LobbyCard } from '@/shared/ui/LobbyCard';

interface JoinRoomCardProps {
  disabled: boolean;
  onJoin: (code: string) => void;
  onWatch: (code: string) => void;
}

export const JoinRoomCard = ({ disabled, onJoin, onWatch }: JoinRoomCardProps) => {
  const { t: translate } = useTranslation();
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
        <CodeInput
          label={translate('online.friendCode')}
          value={code}
          length={ROOM_CODE_LENGTH}
          onChange={setCode}
        />
        <Button variant="primary" type="submit" disabled={blocked}>
          {translate('online.joinRoom')}
        </Button>
        <button
          type="button"
          disabled={blocked}
          onClick={() => onWatch(roomCode)}
          className="text-link text-body"
        >
          <Eye aria-hidden className="size-[1.1cqw]" />
          {translate('online.watch')}
        </button>
      </form>
    </LobbyCard>
  );
};
