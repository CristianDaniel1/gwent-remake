import { TOURNAMENT_SLOTS, type CardMode, type CreateTournament } from '@gwent/shared';
import { useId, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { reportError } from '@/shared/lib/report-error';
import { Button } from '@/shared/ui/Button';
import { CardModeChoice } from '@/shared/ui/CardModeChoice';
import { MutatorPicker } from '@/shared/ui/MutatorPicker';
import { useCreateTournament } from '../api/queries';
import { TOURNAMENT_INPUT } from '../constants/tournaments';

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
      className="flex flex-col items-center gap-[0.8cqw] rounded border border-gold/30 bg-ink/70 p-[1.2cqw]"
    >
      <h2 className="text-[1.3cqw] text-gold">{translate('tournaments.create')}</h2>
      <label htmlFor={nameId} className="flex items-center gap-[0.6cqw] text-[1.1cqw]">
        {translate('tournaments.name')}
        <input
          id={nameId}
          value={name}
          required
          maxLength={40}
          onChange={(event) => setName(event.target.value)}
          className={TOURNAMENT_INPUT}
        />
      </label>
      <div className="flex items-center gap-[0.6cqw] text-[1.1cqw]">
        <span id={slotsId}>{translate('tournaments.slots')}</span>
        <div role="radiogroup" aria-labelledby={slotsId} className="flex gap-[0.4cqw]">
          {TOURNAMENT_SLOTS.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={slots === option}
              onClick={() => setSlots(option)}
              className={cn(
                'cursor-pointer rounded border px-[0.8cqw] py-[0.15cqw]',
                slots === option ? 'border-gold bg-gold/20 text-gold-light' : 'border-gold/30',
              )}
            >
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
      {create.isError && <p role="alert">{translate('server.error')}</p>}
      <Button type="submit" disabled={create.isPending || !name.trim()}>
        {translate('tournaments.createButton')}
      </Button>
    </form>
  );
};
