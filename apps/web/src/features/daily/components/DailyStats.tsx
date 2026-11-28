import { useTranslation } from 'react-i18next';
import { InfoTip } from '@/shared/ui/InfoTip';
import { formatScore } from '../lib/progress';

interface DailyStatsProps {
  attempts: number;
  bestScore: number | null;
  streak: number;
  position: string;
}

export const DailyStats = ({ attempts, bestScore, streak, position }: DailyStatsProps) => {
  const { t: translate } = useTranslation();
  const stats = [
    { label: translate('daily.attemptsLabel'), value: String(attempts) },
    {
      label: translate('daily.bestLabel'),
      value: bestScore === null ? translate('daily.noBest') : formatScore(bestScore),
      hint: translate('daily.scoreHint'),
    },
    { label: translate('daily.positionLabel'), value: position },
    {
      label: translate('daily.streakLabel'),
      value: translate('daily.streakDays', { count: streak }),
    },
  ];

  return (
    <div role="status">
      <dl className="flex gap-[1.8cqw]">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse items-center gap-[0.2cqw]">
            <dt className="flex items-center gap-[0.3cqw] text-[0.8cqw] tracking-[0.15em] whitespace-nowrap text-tan/80 uppercase">
              {stat.label}
              {stat.hint && <InfoTip text={stat.hint} />}
            </dt>
            <dd className="font-display text-[2cqw] leading-none text-gold-light">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};
