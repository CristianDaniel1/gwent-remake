import { useTranslation } from 'react-i18next';
import { useAchievements, usePlayerStats } from '@/features/server';
import type { ProgressTab } from '../interfaces/achievements';
import { AchievementList } from './AchievementList';
import { StatsPanel } from './StatsPanel';

interface ProgressContentProps {
  tab: ProgressTab;
}

export const ProgressContent = ({ tab }: ProgressContentProps) => {
  const { t: translate } = useTranslation();
  const achievements = useAchievements();
  const stats = usePlayerStats();
  const query = tab === 'achievements' ? achievements : stats;

  if (query.isError) return <p role="alert">{translate('server.error')}</p>;
  if (tab === 'achievements') {
    return achievements.data ? <AchievementList achievements={achievements.data} /> : null;
  }
  return stats.data ? <StatsPanel stats={stats.data} /> : null;
};
