import { useTranslation } from 'react-i18next';

interface CollectionProgressProps {
  owned: number;
  total: number;
}

export const CollectionProgress = ({ owned, total }: CollectionProgressProps) => {
  const { t: translate } = useTranslation();
  const label = translate('collection.owned', { owned, total });
  return (
    <div className="flex items-center gap-[1cqw]">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={owned}
        className="collection-progress"
      >
        <div
          className="collection-progress-fill"
          style={{ width: `${total ? (owned / total) * 100 : 0}%` }}
        />
      </div>
      <p className="text-[1.1cqw] tracking-[0.15em] text-gold-light">{label}</p>
    </div>
  );
};
