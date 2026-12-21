import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountForm, ServerOffline, useAccount } from '@/features/account';
import { ROUTES } from '@/shared/constants/routes';
import { LoadingState } from '@/shared/ui/LoadingState';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Stage } from '@/shared/ui/Stage';
import { ProgressContent } from './components/ProgressContent';
import { ProgressTabs } from './components/ProgressTabs';
import type { ProgressTab } from './interfaces/achievements';

export const AchievementsPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { online, checking, failed, profile } = useAccount();
  const [tab, setTab] = useState<ProgressTab>('achievements');

  const content = () => {
    if (checking) return <LoadingState />;
    if (!online) return <ServerOffline message={translate('server.offline')} />;
    if (failed)
      return (
        <p role="alert" className="text-danger-light">
          {translate('server.error')}
        </p>
      );
    if (!profile) {
      return (
        <>
          <p>{translate('achievements.needAccount')}</p>
          <AccountForm />
        </>
      );
    }
    return (
      <>
        <ProgressTabs current={tab} onChange={setTab} />
        <div
          role="tabpanel"
          aria-label={translate(`achievements.tabs.${tab}`)}
          className="flex min-h-0 w-full flex-1 flex-col items-center gap-[1cqw]"
        >
          <ProgressContent tab={tab} />
        </div>
      </>
    );
  };

  return (
    <Stage scene="history">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(0,0,0,0.55),rgba(0,0,0,0.92)_75%)]"
      />
      <div className="absolute inset-0 flex flex-col items-center gap-[1cqw] px-[4cqw] pt-[2cqw] pb-[1.6cqw] upright:overflow-x-hidden upright:overflow-y-auto upright:px-[1.2cqw] upright:pt-[4.2cqw]">
        <PageHeader
          onBack={() => void navigate(ROUTES.onlineMenu)}
          title={translate('achievements.title')}
        />
        {content()}
      </div>
    </Stage>
  );
};
