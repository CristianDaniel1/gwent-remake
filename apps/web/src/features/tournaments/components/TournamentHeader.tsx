import type { Tournament } from '@gwent/shared';
import { Check, Copy, Hash, Layers, Sparkles, Users } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mutatorText } from '@/shared/i18n/mutator-text';
import { cn } from '@/shared/lib/cn';
import { reportError } from '@/shared/lib/report-error';

interface TournamentHeaderProps {
  tournament: Tournament;
}

export const TournamentHeader = ({ tournament }: TournamentHeaderProps) => {
  const { t: translate } = useTranslation();
  const [copied, setCopied] = useState(false);
  const rules = tournament.mutators.map((id) => mutatorText(translate, id).name);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(tournament.code);
      setCopied(true);
    } catch (error) {
      reportError('tournament code: copy', error);
    }
  };

  return (
    <header className="flex flex-col items-center gap-[0.8cqw] text-center">
      <span className={cn('tournament-status', `tournament-status-${tournament.status}`)}>
        {translate(`tournaments.status.${tournament.status}`)}
      </span>
      <h1 className="tournament-title">{tournament.name}</h1>
      <ul className="flex flex-wrap justify-center gap-[0.6cqw]">
        <li className="tournament-chip">
          <Hash aria-hidden className="size-[1cqw] text-gold" />
          <span>{translate('tournaments.codeIs', { code: tournament.code })}</span>
          <button
            type="button"
            aria-label={
              copied ? translate('tournaments.copied') : translate('tournaments.copyCode')
            }
            title={copied ? translate('tournaments.copied') : translate('tournaments.copyCode')}
            onClick={() => void copyCode()}
            className="cursor-pointer text-tan transition-colors hover:text-gold"
          >
            {copied ? (
              <Check aria-hidden className="size-[1cqw]" />
            ) : (
              <Copy aria-hidden className="size-[1cqw]" />
            )}
          </button>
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
