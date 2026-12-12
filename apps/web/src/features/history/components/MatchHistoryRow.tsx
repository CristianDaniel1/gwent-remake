import type { MatchSummary } from '@gwent/shared';
import { Bot, Play, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { mutatorText } from '@/shared/i18n/mutator-text';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { cn } from '@/shared/lib/cn';
import { FactionShield } from '@/shared/ui/FactionShield';
import { IconButton } from '@/shared/ui/IconButton';
import { ROUTES } from '@/shared/constants/routes';
import { HISTORY_ROW_STYLES, RESULT_STYLES } from '../constants/styles';
import { RoundScores } from './RoundScores';

interface MatchHistoryRowProps {
  match: MatchSummary;
  date: string;
}

export const MatchHistoryRow = ({ match, date }: MatchHistoryRowProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const navigate = useNavigate();
  const watchLabel = translate('history.watch', { date });
  const isOnline = match.mode === 'online';
  const OpponentIcon = isOnline ? User : Bot;

  return (
    <tr className={cn('history-row', HISTORY_ROW_STYLES[match.result])}>
      <td className="text-body whitespace-nowrap text-tan">{date}</td>
      <td>
        <span className="flex items-center gap-[0.6cqw]">
          {[match.faction, match.opponent].map((faction, index) => (
            <span key={index} className="flex items-center gap-[0.4cqw]">
              {index === 1 && <span className="px-[0.2cqw] text-caption text-tan/60">VS</span>}
              <FactionShield faction={faction} className="size-[1.6cqw]" />
              {factionText(faction)}
            </span>
          ))}
        </span>
      </td>
      <td>
        <span className="flex items-center gap-[0.4cqw]">
          <OpponentIcon aria-hidden className="size-[1cqw] text-tan/70" />
          {isOnline ? match.opponentName : translate('history.vsBot')}
        </span>
        {!!match.mutators.length && (
          <span className="block text-caption text-tan/80">
            {match.mutators.map((id) => mutatorText(translate, id).name).join(' · ')}
          </span>
        )}
      </td>
      <td className={cn('font-display text-body-lg', RESULT_STYLES[match.result])}>
        {translate(`history.${match.result}`)}
      </td>
      <td>
        <RoundScores match={match} />
      </td>
      <td className="text-right">
        <IconButton
          icon={Play}
          label={watchLabel}
          onClick={() => void navigate(ROUTES.replay(match.id))}
          primary
          className="ml-auto"
        />
      </td>
    </tr>
  );
};
