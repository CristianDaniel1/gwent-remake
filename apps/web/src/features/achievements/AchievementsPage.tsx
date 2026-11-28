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
          className="contents"
        >
          <ProgressContent tab={tab} />
        </div>
      </>
    );
  };

  return (
    <Stage scene="history">
      <div className="absolute inset-0 flex flex-col items-center gap-[1.2cqw] overflow-y-auto bg-black/80 px-[4cqw] py-[3cqw]">
        <BackButton onClick={() => void navigate(ONLINE_MENU_PATH)} />
        <h1 className="text-[2.4cqw] text-gold">{translate('achievements.title')}</h1>
        <p className="max-w-[50cqw] text-center text-[1cqw] text-[tan]">
          {translate('achievements.intro')}
        </p>
        {content()}
      </div>
    </Stage>
  );
};
