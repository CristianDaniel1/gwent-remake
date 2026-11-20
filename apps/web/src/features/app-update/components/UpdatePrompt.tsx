import { useTranslation } from 'react-i18next';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { reportError } from '@/shared/lib/report-error';
import { Button } from '@/shared/ui/Button';

export const UpdatePrompt = () => {
  const { t: translate } = useTranslation();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError: (error: unknown) => reportError('app update: register', error),
  });

  const update = async () => {
    try {
      await updateServiceWorker(true);
    } catch (error) {
      reportError('app update: reload', error);
    }
  };

  if (!needRefresh) return null;
  return (
    <section
      aria-label={translate('appUpdate.title')}
      className="fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-3 rounded border border-gold bg-ink/95 px-4 py-3 text-sm text-parchment shadow-lg"
    >
      <p aria-live="polite">{translate('appUpdate.available')}</p>
      <Button onClick={() => void update()}>{translate('appUpdate.reload')}</Button>
      <Button onClick={() => setNeedRefresh(false)}>{translate('appUpdate.later')}</Button>
    </section>
  );
};
