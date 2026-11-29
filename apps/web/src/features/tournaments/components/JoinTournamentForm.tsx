import { ROOM_CODE_LENGTH } from '@gwent/shared';
import { KeyRound } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Button } from '@/shared/ui/Button';
import { LobbyCard } from '@/shared/ui/LobbyCard';

export const JoinTournamentForm = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const codeId = useId();
  const tournamentCode = code.trim().toUpperCase();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void navigate(`/tournaments/${tournamentCode}`);
  };

  return (
    <LobbyCard
      icon={KeyRound}
      title={translate('tournaments.join')}
      hint={translate('tournaments.joinHint')}
    >
      <form
        aria-label={translate('tournaments.join')}
        onSubmit={submit}
        className="flex w-full items-center gap-[0.8cqw]"
      >
        <label htmlFor={codeId} className="sr-only">
          {translate('tournaments.code')}
        </label>
        <input
          id={codeId}
          value={code}
          maxLength={ROOM_CODE_LENGTH}
          autoComplete="off"
          spellCheck={false}
          placeholder="ABCDE"
          onChange={(event) => setCode(event.target.value)}
          className="lobby-code-input min-w-0 flex-1"
        />
        <Button type="submit" disabled={tournamentCode.length !== ROOM_CODE_LENGTH}>
          {translate('tournaments.open')}
        </Button>
      </form>
    </LobbyCard>
  );
};
