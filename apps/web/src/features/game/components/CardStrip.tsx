import type { ReactNode } from 'react';
import { CARD_GAP, CARD_W } from '../constants/layout';

interface CardStripProps<T> {
  items: readonly T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
}

export const CardStrip = <T,>({ items, getKey, renderItem }: CardStripProps<T>) => {
  const count = items.length;
  const spacing = `min(${CARD_GAP}, (100% - ${count} * ${CARD_W}) / ${Math.max(1, count - 1)})`;

  return (
    <div className="flex h-full w-full items-center justify-center">
      {items.map((item, index) => (
        <div
          key={getKey(item)}
          className="relative"
          style={{ marginLeft: index === 0 ? 0 : spacing, zIndex: index }}
        >
          {renderItem(item)}
        </div>
      ))}
    </div>
  );
};
