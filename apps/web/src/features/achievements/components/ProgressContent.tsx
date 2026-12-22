import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { useAchievements, usePlayerStats } from '../api/queries';
import { LoadingState } from '@/shared/ui/LoadingState';
import type { ProgressTab } from '../interfaces/achievements';
import { AchievementList } from './AchievementList';
import { StatsPanel } from './StatsPanel';

interface ProgressContentProps {
  tab: ProgressTab;
}

export const ProgressContent = ({ tab }: ProgressContentProps) => {
  const achievements = useAchievements();
  const stats = usePlayerStats();
  const query = tab === 'achievements' ? achievements : stats;

  if (query.isError) return <ErrorMessage />;
  if (tab === 'achievements') {
    return achievements.data ? (
      <AchievementList achievements={achievements.data} />
    ) : (
      <LoadingState />
    );
  }
  return stats.data ? <StatsPanel stats={stats.data} /> : <LoadingState />;
};
