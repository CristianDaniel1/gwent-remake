import { useTranslation } from 'react-i18next';
import { useFactionText } from '@/shared/i18n/useFactionText';
import type { CardFilter } from '../interfaces/collection';

/**
 * Builds a function that names a card group or filter.
 *
 * @returns The translator: group or filter in, name out.
 */
export const useCardGroupText = () => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  return (filter: CardFilter) => {
    if (filter === 'all' || filter === 'neutral' || filter === 'special') {
      return translate(`collection.filters.${filter}`);
    }
    return factionText(filter);
  };
};
