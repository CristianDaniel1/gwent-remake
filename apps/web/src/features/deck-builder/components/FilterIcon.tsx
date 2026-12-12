import type { CardFilter } from '../interfaces/filters';
import { FILTER_ICON_SHAPES } from '../data/filters';

interface FilterIconProps {
  filter: CardFilter;
  className?: string;
}

export const FilterIcon = ({ filter, className }: FilterIconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className}>
    {FILTER_ICON_SHAPES[filter].map((shape) => (
      <path
        key={shape.path}
        d={shape.path}
        fillRule="evenodd"
        fill={shape.outline ? 'none' : 'currentColor'}
        stroke={shape.outline ? 'currentColor' : 'none'}
        strokeWidth={shape.outline ? 1.5 : 0}
      />
    ))}
  </svg>
);
