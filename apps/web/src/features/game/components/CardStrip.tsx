import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { CARD_GAP, CARD_W } from '../constants/layout';

interface CardStripProps<T> {
  items: readonly T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  className?: string;
}

export const CardStrip = <T,>({ items, getKey, renderItem, className }: CardStripProps<T>) => {
  const count = items.length;
  const spacing = `min(${CARD_GAP}, (100% - ${count} * ${CARD_W}) / ${Math.max(1, count - 1)})`;

  return (
    <div className={cn('flex h-full w-full items-center justify-center', className)}>
      {items.map((item, index) => (
        <div
          key={getKey(item)}
          className="relative flex pb-[0.1cqw]"
          style={{ marginLeft: index === 0 ? 0 : spacing, zIndex: index }}
        >
          {renderItem(item)}
        </div>
      ))}
    </div>
  );
};
