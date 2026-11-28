import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { COLLECTION_TABS } from '../data/collection';
import type { CollectionTab } from '../interfaces/collection';

interface CollectionTabsProps {
  current: CollectionTab;
  onChange: (tab: CollectionTab) => void;
}

export const CollectionTabs = ({ current, onChange }: CollectionTabsProps) => {
  const { t: translate } = useTranslation();

  return (
    <div role="tablist" className="flex gap-[2.4cqw]">
      {COLLECTION_TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={tab === current}
          onClick={() => onChange(tab)}
          className={cn('collection-tab', tab === current && 'collection-tab-active')}
        >
          {translate(`collection.tabs.${tab}`)}
        </button>
      ))}
    </div>
  );
};
