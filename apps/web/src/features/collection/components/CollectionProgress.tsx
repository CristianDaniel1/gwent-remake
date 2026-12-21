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
    <div className="flex items-center gap-[1cqw] upright:flex-col">
      <ProgressMeter label={label} value={owned} max={total} />
      <p className="text-body-lg tracking-[0.15em] text-gold-light">{label}</p>
    </div>
  );
};
