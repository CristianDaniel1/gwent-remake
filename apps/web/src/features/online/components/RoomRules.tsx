import { useTranslation } from 'react-i18next';
import type { CardMode } from '@gwent/shared';
import { cn } from '@/shared/lib/cn';
import { mutatorNames } from '../lib/room';

interface RoomRulesProps {
  mutators: readonly string[];
  cardMode?: CardMode | undefined;
  className?: string;
}

export const RoomRules = ({ mutators, cardMode, className }: RoomRulesProps) => {
  const { t: translate } = useTranslation();
  if (!mutators.length && cardMode !== 'collection') return null;
  return (
    <div className={cn('flex flex-col items-center text-[tan]', className)}>
      {cardMode === 'collection' && <p>{translate('cardMode.room')}</p>}
      {!!mutators.length && (
        <p>{translate('online.rulesInRoom', { rules: mutatorNames(translate, mutators) })}</p>
      )}
    </div>
  );
};
