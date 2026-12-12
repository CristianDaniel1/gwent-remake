import { ROOM_CODE_LENGTH } from '@gwent/shared';
import { KeyRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Button } from '@/shared/ui/Button';
import { CodeInput } from '@/shared/ui/CodeInput';
import { LobbyCard } from '@/shared/ui/LobbyCard';
import { ROUTES } from '@/shared/constants/routes';

export const JoinTournamentForm = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const tournamentCode = code.trim().toUpperCase();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void navigate(ROUTES.tournament(tournamentCode));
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
        className="flex w-full flex-col items-center gap-[0.8cqw]"
      >
        <CodeInput
          label={translate('tournaments.code')}
          value={code}
          length={ROOM_CODE_LENGTH}
          onChange={setCode}
        />
        <Button
          variant="primary"
          type="submit"
          disabled={tournamentCode.length !== ROOM_CODE_LENGTH}
        >
          {translate('tournaments.open')}
        </Button>
      </form>
    </LobbyCard>
  );
};
