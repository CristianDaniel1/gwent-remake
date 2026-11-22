import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { PROGRESS_TABS } from '../data/tabs';
import type { ProgressTab } from '../interfaces/achievements';

interface ProgressTabsProps {
  current: ProgressTab;
  onChange: (tab: ProgressTab) => void;
}

export const ProgressTabs = ({ current, onChange }: ProgressTabsProps) => {
  const { t: translate } = useTranslation();

  return (
    <div role="tablist" className="flex gap-[0.5cqw]">
      {PROGRESS_TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={tab === current}
          onClick={() => onChange(tab)}
          className={cn(
            'rounded border px-[1.2cqw] py-[0.3cqw] text-[1.05cqw]',
            tab === current ? 'border-gold bg-gold/20 text-gold' : 'border-gold/30 text-[tan]',
          )}
        >
          {translate(`achievements.tabs.${tab}`)}
        </button>
      ))}
    </div>
  );
};
