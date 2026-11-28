import { dailyChallenge, dailyDateOf } from '@gwent/shared';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trophy } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useDailyLeaderboard } from '@/features/server';
import { BackButton } from '@/shared/ui/BackButton';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { Stage } from '@/shared/ui/Stage';
import { ChallengeSide } from './components/ChallengeSide';
import { DailyHeader } from './components/DailyHeader';
import { DailyLeaderboard } from './components/DailyLeaderboard';
import { DailyReward } from './components/DailyReward';
import { DailyStats } from './components/DailyStats';
import { MatchRules } from './components/MatchRules';
import { winStreak } from './lib/progress';
import { useDailyProgressStore } from './store/daily-progress.store';

export const DailyPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const [challenge] = useState(() => dailyChallenge(dailyDateOf(new Date())));
  const [rankingOpen, setRankingOpen] = useState(false);
  const progress = useDailyProgressStore((store) => store.progress);
  const winDates = useDailyProgressStore((store) => store.winDates);
  const board = useDailyLeaderboard(challenge.date);
  const today = progress?.date === challenge.date ? progress : null;
  const bestScore = today?.bestScore ?? null;
  const rank = board.data?.you?.rank;

  return (
    <Stage scene="history">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(0,0,0,0.45),rgba(0,0,0,0.92)_80%)]"
      />
      <div className="absolute inset-0 flex flex-col items-center px-[4cqw] pt-[2cqw] pb-[2.2cqw]">
        <BackButton onClick={() => void navigate('/')} />
        <button
          type="button"
          onClick={() => setRankingOpen(true)}
          className="absolute top-[1cqw] right-[1cqw] flex cursor-pointer items-center gap-[0.4cqw] text-[1cqw] hover:text-gold"
        >
          <Trophy aria-hidden className="size-[1.2cqw]" />
          {translate('daily.leaderboard')}
        </button>
        <DailyHeader date={challenge.date} />

        <div className="flex flex-1 items-center gap-[2cqw]">
          <ChallengeSide title={translate('daily.you')} deck={challenge.decks.p1} />
          <MatchRules mutators={challenge.mutators} difficulty={challenge.difficulty} />
          <ChallengeSide title={translate('daily.opponent')} deck={challenge.decks.p2} isOpponent />
        </div>

        <section
          aria-label={translate('daily.todayTitle')}
          className="page-band mt-auto justify-between"
        >
          <DailyStats
            attempts={today?.attempts ?? 0}
            bestScore={bestScore}
            position={rank ? translate('daily.rank', { rank }) : translate('daily.noBest')}
            streak={winStreak(winDates, challenge.date)}
          />
          <DailyReward faction={challenge.decks.p1.faction} wonToday={bestScore !== null} />
          <Button
            className="px-[2.4cqw] text-[1.4cqw] whitespace-nowrap"
            onClick={() => void navigate('/daily/play')}
          >
            {translate('daily.play')}
          </Button>
        </section>
      </div>
      <AnimatePresence>
        {rankingOpen && (
          <Modal
            title={translate('daily.leaderboard')}
            footer={
              <Button onClick={() => setRankingOpen(false)}>{translate('match.close')}</Button>
            }
          >
            <DailyLeaderboard board={board.data} failed={board.isError} />
          </Modal>
        )}
      </AnimatePresence>
    </Stage>
  );
};
