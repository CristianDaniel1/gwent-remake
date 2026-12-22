import { TOURNAMENT_SLOTS, type CardMode, type CreateTournament } from '@gwent/shared';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { Trophy, Users } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { reportError } from '@/shared/lib/report-error';
import { Button } from '@/shared/ui/Button';
import { CardModeChoice } from '@/shared/ui/CardModeChoice';
import { ChoiceGroup } from '@/shared/ui/ChoiceGroup';
import { LobbyCard } from '@/shared/ui/LobbyCard';
import { MutatorPicker } from '@/shared/ui/MutatorPicker';
import { TextField } from '@/shared/ui/TextField';
import { ROUTES } from '@/shared/constants/routes';
import { useCreateTournament } from '../api/queries';
import { TOURNAMENT_NAME_MAX_LENGTH } from '../constants/tournaments';

export const CreateTournamentForm = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateTournament();
  const [name, setName] = useState('');
  const [slots, setSlots] = useState<CreateTournament['slots']>(4);
  const [mutators, setMutators] = useState<string[]>([]);
  const [cardMode, setCardMode] = useState<CardMode>('free');
  const nameId = useId();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const tournament = await create.mutateAsync({ name, slots, mutators, cardMode });
      await navigate(ROUTES.tournament(tournament.code));
    } catch (error) {
      reportError('tournaments: create', error);
    }
  };

  return (
    <LobbyCard
      icon={Trophy}
      title={translate('tournaments.create')}
      hint={translate('tournaments.createHint')}
    >
      <form
        aria-label={translate('tournaments.create')}
        onSubmit={(event) => void submit(event)}
        className="flex w-full flex-col items-center gap-[1.4cqw]"
      >
        <TextField
          id={nameId}
          label={translate('tournaments.name')}
          value={name}
          required
          maxLength={TOURNAMENT_NAME_MAX_LENGTH}
          onChange={(event) => setName(event.target.value)}
          className="w-[24cqw] max-w-full"
        />
        <ChoiceGroup
          title={translate('tournaments.slots')}
          options={TOURNAMENT_SLOTS}
          value={slots}
          renderOption={(option) => (
            <>
              <Users aria-hidden className="size-[1cqw]" />
              {option}
            </>
          )}
          onChange={setSlots}
        />
        <CardModeChoice value={cardMode} hasAccount onChange={setCardMode} />
        <MutatorPicker
          value={mutators}
          hint={translate('tournaments.rulesHint')}
          onChange={setMutators}
        />
        {create.isError && <ErrorMessage />}
        <Button variant="primary" type="submit" disabled={create.isPending || !name.trim()}>
          {translate('tournaments.createButton')}
        </Button>
      </form>
    </LobbyCard>
  );
};
