import { ROOM_CODE_LENGTH } from '@gwent/shared';
import { useId, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Button } from '@/shared/ui/Button';
import { TOURNAMENT_INPUT } from '../constants/tournaments';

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
    <form
      aria-label={translate('tournaments.join')}
      onSubmit={submit}
      className="flex items-center gap-[0.6cqw] text-[1.1cqw]"
    >
      <label htmlFor={codeId}>{translate('tournaments.code')}</label>
      <input
        id={codeId}
        value={code}
        maxLength={ROOM_CODE_LENGTH}
        onChange={(event) => setCode(event.target.value)}
        className={`${TOURNAMENT_INPUT} w-[7cqw] uppercase`}
      />
      <Button type="submit" disabled={tournamentCode.length !== ROOM_CODE_LENGTH}>
        {translate('tournaments.open')}
      </Button>
    </form>
  );
};
