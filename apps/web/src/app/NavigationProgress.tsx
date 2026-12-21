import { useTranslation } from 'react-i18next';
import { useNavigation } from 'react-router';

export const NavigationProgress = () => {
  const { state } = useNavigation();
  const { t: translate } = useTranslation();

  if (state !== 'loading') return null;

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.75 animate-progress-appear overflow-hidden bg-gold/15"
    >
      <span className="sr-only">{translate('loading')}</span>
      <div
        aria-hidden
        className="h-full w-2/5 animate-progress-slide bg-gold shadow-[0_0_8px_var(--color-gold)] motion-reduce:w-full motion-reduce:animate-turn-pulse"
      />
    </div>
  );
};
