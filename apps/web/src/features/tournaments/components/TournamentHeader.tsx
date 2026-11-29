import type { Tournament } from '@gwent/shared';
import { Hash, Layers, Sparkles, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { mutatorText } from '@/shared/i18n/mutator-text';
import { cn } from '@/shared/lib/cn';
import { CopyButton } from '@/shared/ui/CopyButton';

interface TournamentHeaderProps {
  tournament: Tournament;
}

export const TournamentHeader = ({ tournament }: TournamentHeaderProps) => {
  const { t: translate } = useTranslation();
  const rules = tournament.mutators.map((id) => mutatorText(translate, id).name);

  return (
    <header className="flex flex-col items-center gap-[0.8cqw] text-center">
      <span className={cn('tournament-status', `tournament-status-${tournament.status}`)}>
        {translate(`tournaments.status.${tournament.status}`)}
      </span>
      <h1 className="page-title">{tournament.name}</h1>
      <ul className="flex flex-wrap justify-center gap-[0.6cqw]">
        <li className="tournament-chip">
          <Hash aria-hidden className="size-[1cqw] text-gold" />
          <span>{translate('tournaments.codeIs', { code: tournament.code })}</span>
          <CopyButton text={tournament.code} className="ml-[0.3cqw]" />
        </li>
        <li className="tournament-chip">
          <Users aria-hidden className="size-[1cqw] text-gold" />
          {translate('tournaments.players', {
            count: tournament.players.length,
            slots: tournament.slots,
          })}
        </li>
        <li className="tournament-chip">
          <Layers aria-hidden className="size-[1cqw] text-gold" />
          {translate(`cardMode.${tournament.cardMode}`)}
        </li>
        {!!rules.length && (
          <li className="tournament-chip">
            <Sparkles aria-hidden className="size-[1cqw] text-gold" />
            {rules.join(', ')}
          </li>
        )}
      </ul>
    </header>
  );
};
