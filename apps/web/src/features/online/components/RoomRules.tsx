import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { mutatorNames } from '../lib/room';

interface RoomRulesProps {
  mutators: readonly string[];
  className?: string;
}

export const RoomRules = ({ mutators, className }: RoomRulesProps) => {
  const { t: translate } = useTranslation();
  if (!mutators.length) return null;
  return (
    <p className={cn('text-[tan]', className)}>
      {translate('online.rulesInRoom', { rules: mutatorNames(translate, mutators) })}
    </p>
  );
};
