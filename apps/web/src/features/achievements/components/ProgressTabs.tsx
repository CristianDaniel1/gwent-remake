import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { PROGRESS_TABS } from '../data/achievements';
import type { ProgressTab } from '../interfaces/achievements';

interface ProgressTabsProps {
  current: ProgressTab;
  onChange: (tab: ProgressTab) => void;
}

export const ProgressTabs = ({ current, onChange }: ProgressTabsProps) => {
  const { t: translate } = useTranslation();

  return (
    <div role="tablist" className="flex gap-[2.4cqw]">
      {PROGRESS_TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={tab === current}
          onClick={() => onChange(tab)}
          className={cn('page-tab', tab === current && 'page-tab-active')}
        >
          {translate(`achievements.tabs.${tab}`)}
        </button>
      ))}
    </div>
  );
};
