import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router';
import { IS_DEV } from '@/shared/config/env';
import { errorMessage } from '@/shared/lib/error-message';
import { reportError } from '@/shared/lib/report-error';
import { Button } from '@/shared/ui/Button';
import { ROUTES } from '@/shared/constants/routes';

export const ErrorBoundary = () => {
  const error = useRouteError();
  const navigate = useNavigate();
  const { t: translate } = useTranslation();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  useEffect(() => {
    if (!notFound) reportError('route', error);
  }, [error, notFound]);

  return (
    <main role="alert" className="flex h-full flex-col items-center justify-center gap-4 p-4">
      <h1 className="text-3xl text-gold-soft">
        {translate(notFound ? 'error.notFound' : 'error.title')}
      </h1>
      {!notFound && <p className="text-parchment-dark">{translate('error.description')}</p>}
      {IS_DEV && !notFound && (
        <pre className="max-w-full overflow-auto text-sm text-tan">{errorMessage(error)}</pre>
      )}
      <Button variant="primary" onClick={() => void navigate(ROUTES.menu, { replace: true })}>
        {translate('error.backToMenu')}
      </Button>
    </main>
  );
};
