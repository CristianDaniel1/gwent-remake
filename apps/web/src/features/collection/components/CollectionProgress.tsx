import { useTranslation } from 'react-i18next';
import { ProgressMeter } from '@/shared/ui/ProgressMeter';

interface CollectionProgressProps {
  owned: number;
  total: number;
}

export const CollectionProgress = ({ owned, total }: CollectionProgressProps) => {
  const { t: translate } = useTranslation();
  const label = translate('collection.owned', { owned, total });
  return (
    <div className="flex items-center gap-[1cqw]">
      <ProgressMeter label={label} value={owned} max={total} />
      <p className="text-[1.1cqw] tracking-[0.15em] text-gold-light">{label}</p>
    </div>
  );
};
