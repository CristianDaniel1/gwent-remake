import { dailyChallenge, dailyDateOf } from '@gwent/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { mutatorText } from '@/shared/i18n/mutator-text';
import { BackButton } from '@/shared/ui/BackButton';
import { Button } from '@/shared/ui/Button';
import { Stage } from '@/shared/ui/Stage';
import { ChallengeSide } from './components/ChallengeSide';
import { DailyLeaderboard } from './components/DailyLeaderboard';
import { formatScore } from './lib/progress';
import { useDailyProgressStore } from './store/daily-progress.store';

export const DailyPage = () => {
  const { t: translate, i18n } = useTranslation();
  const navigate = useNavigate();
  const [challenge] = useState(() => dailyChallenge(dailyDateOf(new Date())));
  const progress = useDailyProgressStore((store) => store.progress);
  const today = progress?.date === challenge.date ? progress : null;
  const day = new Date(`${challenge.date}T12:00:00Z`).toLocaleDateString(i18n.language, {
    dateStyle: 'long',
    timeZone: 'UTC',
  });
  const rules = challenge.mutators.map((id) => mutatorText(translate, id).name).join(', ');

  return (
    <Stage scene="history">
      <div className="absolute inset-0 flex flex-col items-center gap-[1.2cqw] overflow-y-auto bg-black/80 px-[4cqw] py-[3cqw]">
        <BackButton onClick={() => void navigate('/')} />
        <h1 className="text-[2.4cqw] text-gold">{translate('daily.title')}</h1>
        <p className="text-[1.1cqw]">{day}</p>
        <p className="max-w-[46cqw] text-center text-[1cqw] text-[tan]">
          {translate('daily.intro')}
        </p>

        <div className="flex items-center gap-[4cqw]">
          <ChallengeSide title={translate('daily.you')} deck={challenge.decks.p1} />
          <span className="text-[2cqw] text-gold">×</span>
          <ChallengeSide title={translate('daily.opponent')} deck={challenge.decks.p2} />
        </div>
        <p className="text-[1cqw]">
          {rules ? translate('daily.rules', { rules }) : translate('daily.noRules')} ·{' '}
          {translate('daily.difficulty', {
            difficulty: translate(`difficulty.${challenge.difficulty}`),
          })}
        </p>

        <Button onClick={() => void navigate('/daily/play')}>{translate('daily.play')}</Button>
        <p role="status" className="text-[1cqw]">
          {translate('daily.attempts', { count: today?.attempts ?? 0 })} ·{' '}
          {today && today.bestScore !== null
            ? translate('daily.best', { score: formatScore(today.bestScore) })
            : translate('daily.noWin')}
        </p>
        <DailyLeaderboard date={challenge.date} />
      </div>
    </Stage>
  );
};
