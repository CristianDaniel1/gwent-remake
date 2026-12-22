import { selectWithArrows } from '../lib/arrow-selection';
import { cn } from '../lib/cn';

interface TabsProps<T extends string> {
  tabs: readonly T[];
  current: T;
  labelOf: (tab: T) => string;
  onChange: (tab: T) => void;
}

export const Tabs = <T extends string>({ tabs, current, labelOf, onChange }: TabsProps<T>) => (
  <div
    role="tablist"
    onKeyDown={(event) => selectWithArrows(event, tabs, current, onChange)}
    className="flex gap-[2.4cqw]"
  >
    {tabs.map((tab) => {
      const isSelected = tab === current;
      return (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={isSelected}
          tabIndex={isSelected ? 0 : -1}
          onClick={() => onChange(tab)}
          className={cn('page-tab', isSelected && 'page-tab-active')}
        >
          {labelOf(tab)}
        </button>
      );
    })}
  </div>
);
