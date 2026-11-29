import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountForm, useAccount } from '@/features/server';
import { ONLINE_MENU_PATH } from '@/shared/constants/routes';
import { BackButton } from '@/shared/ui/BackButton';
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
    if (checking) return null;
    if (!online) return <p className="max-w-[40cqw] text-center">{translate('server.offline')}</p>;
    if (failed) return <p role="alert">{translate('server.error')}</p>;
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
      <div className="absolute inset-0 flex flex-col items-center gap-[1cqw] px-[4cqw] pt-[2cqw] pb-[1.6cqw]">
        <BackButton onClick={() => void navigate(ONLINE_MENU_PATH)} />
        <h1 className="sr-only">{translate('achievements.title')}</h1>
        {content()}
      </div>
    </Stage>
  );
};
