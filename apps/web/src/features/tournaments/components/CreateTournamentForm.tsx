import { TOURNAMENT_SLOTS, type CardMode, type CreateTournament } from '@gwent/shared';
import { Trophy, Users } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { reportError } from '@/shared/lib/report-error';
import { Button } from '@/shared/ui/Button';
import { CardModeChoice } from '@/shared/ui/CardModeChoice';
import { MutatorPicker } from '@/shared/ui/MutatorPicker';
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
  const slotsId = useId();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const tournament = await create.mutateAsync({ name, slots, mutators, cardMode });
      await navigate(`/tournaments/${tournament.code}`);
    } catch (error) {
      reportError('tournaments: create', error);
    }
  };

  return (
    <form
      aria-label={translate('tournaments.create')}
      onSubmit={(event) => void submit(event)}
      className="lobby-card gap-[1.4cqw]"
    >
      <span aria-hidden className="lobby-card-icon">
        <Trophy className="size-[1.6cqw]" />
      </span>
      <div className="flex flex-col items-center gap-[0.4cqw]">
        <h2 className="lobby-card-title">{translate('tournaments.create')}</h2>
        <p className="lobby-card-hint max-w-[30cqw]">{translate('tournaments.createHint')}</p>
      </div>
      <label htmlFor={nameId} className="account-field w-[24cqw]">
        <span className="text-tan">{translate('tournaments.name')}</span>
        <input
          id={nameId}
          value={name}
          required
          maxLength={TOURNAMENT_NAME_MAX_LENGTH}
          onChange={(event) => setName(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-parchment outline-none"
        />
      </label>
      <div className="option-group">
        <h3 id={slotsId} className="option-title">
          {translate('tournaments.slots')}
        </h3>
        <div role="radiogroup" aria-labelledby={slotsId} className="option-choices">
          {TOURNAMENT_SLOTS.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={slots === option}
              onClick={() => setSlots(option)}
              className={cn('option-choice', slots === option && 'option-choice-active')}
            >
              <Users aria-hidden className="size-[1cqw]" />
              {option}
            </button>
          ))}
        </div>
      </div>
      <CardModeChoice value={cardMode} hasAccount onChange={setCardMode} />
      <MutatorPicker
        value={mutators}
        hint={translate('tournaments.rulesHint')}
        onChange={setMutators}
      />
      {create.isError && (
        <p role="alert" className="text-red-300">
          {translate('server.error')}
        </p>
      )}
      <Button type="submit" disabled={create.isPending || !name.trim()}>
        {translate('tournaments.createButton')}
      </Button>
    </form>
  );
};
