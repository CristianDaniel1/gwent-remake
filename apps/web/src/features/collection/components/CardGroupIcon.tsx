import { assets } from '@/shared/lib/assets';
import { cn } from '@/shared/lib/cn';
import { FactionShield } from '@/shared/ui/FactionShield';
import { CARD_FILTER_ICONS } from '../data/collection';
import type { CardFilter } from '../interfaces/collection';

interface CardGroupIconProps {
  filter: CardFilter;
  className: string;
}

export const CardGroupIcon = ({ filter, className }: CardGroupIconProps) => {
  if (filter === 'all' || filter === 'neutral' || filter === 'special') {
    return (
      <span
        aria-hidden
        className={cn('shrink-0 bg-contain bg-center bg-no-repeat', className)}
        style={{ backgroundImage: `url(${assets.icon(CARD_FILTER_ICONS[filter])})` }}
      />
    );
  }
  return <FactionShield faction={filter} className={className} />;
};
