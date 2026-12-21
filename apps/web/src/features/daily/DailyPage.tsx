import { dailyChallenge, dailyDateOf } from '@gwent/shared';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trophy } from 'lucide-react';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { isDemo } from '@/shared/lib/demo';
import { useDailyLeaderboard } from './api/queries';
import { HeaderAction } from '@/shared/ui/HeaderAction';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Stage } from '@/shared/ui/Stage';
import { DailyCountdown } from './components/DailyCountdown';
import { DailyHeader } from './components/DailyHeader';
import { DailyLeaderboard } from './components/DailyLeaderboard';
import { DailyReward } from './components/DailyReward';
import { DailyStats } from './components/DailyStats';
import { DeckComparison } from './components/DeckComparison';
import { DuelLeader } from './components/DuelLeader';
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
  const demo = isDemo();

  return (
    <Stage scene="history">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(0,0,0,0.6),rgba(0,0,0,0.92)_80%)]"
      />
      <div className="absolute inset-0 flex flex-col items-center px-[4cqw] pt-[2cqw] pb-[2.2cqw] upright:overflow-x-hidden upright:overflow-y-auto upright:px-[1.2cqw] upright:pt-[4.2cqw]">
        <PageHeader
          onBack={() => void navigate(ROUTES.menu)}
          {...(!demo && {
            action: (
              <HeaderAction
                icon={Trophy}
                label={translate('daily.leaderboard')}
                onClick={() => setRankingOpen(true)}
              />
            ),
          })}
        />
        <DailyHeader date={challenge.date} />

        <div className="flex flex-1 items-center gap-[1.6cqw] upright:w-full upright:flex-wrap upright:justify-evenly upright:gap-y-[0.4cqw] upright:py-[1cqw]">
          <DuelLeader leaderId={challenge.decks.p1.leader} />
          <div className="duel-panel upright:order-last">
            <DeckComparison you={challenge.decks.p1} opponent={challenge.decks.p2} />
            <MatchRules mutators={challenge.mutators} difficulty={challenge.difficulty} />
          </div>
          <DuelLeader leaderId={challenge.decks.p2.leader} isOpponent />
        </div>

        <section
          aria-label={translate('daily.todayTitle')}
          className="page-band justify-between py-[1.2cqw]"
        >
          <DailyStats
            attempts={today?.attempts ?? 0}
            bestScore={bestScore}
            {...(!demo && {
              position: rank ? translate('daily.rank', { rank }) : translate('daily.noBest'),
            })}
            streak={winStreak(winDates, challenge.date)}
          />
          <span aria-hidden className="band-divider" />
          {demo ? (
            <p className="max-w-[22cqw] text-body text-tan">{translate('demo.dailyLocal')}</p>
          ) : (
            <DailyReward faction={challenge.decks.p1.faction} wonToday={bestScore !== null} />
          )}
          <span aria-hidden className="band-divider" />
          <div className="flex flex-col items-center gap-[0.6cqw]">
            <Button
              variant="primary"
              className="px-[2.4cqw] text-[1.4cqw] whitespace-nowrap"
              onClick={() => void navigate(ROUTES.dailyMatch)}
            >
              {translate('daily.play')}
            </Button>
            <DailyCountdown />
          </div>
        </section>
      </div>
      <AnimatePresence>
        {rankingOpen && (
          <Modal title={translate('daily.leaderboard')} onClose={() => setRankingOpen(false)}>
            <DailyLeaderboard board={board.data} failed={board.isError} />
          </Modal>
        )}
      </AnimatePresence>
    </Stage>
  );
};
