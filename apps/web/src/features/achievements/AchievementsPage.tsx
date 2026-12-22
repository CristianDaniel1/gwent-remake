import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountForm, AccountGate } from '@/features/account';
import { ROUTES } from '@/shared/constants/routes';
import { PAGE_LIST_LAYOUT, PAGE_LIST_SHADE } from '@/shared/constants/styles';
import { PageHeader } from '@/shared/ui/PageHeader';
import { PageLayout } from '@/shared/ui/PageLayout';
import { Tabs } from '@/shared/ui/Tabs';
import { ProgressContent } from './components/ProgressContent';
import { PROGRESS_TABS } from './data/achievements';
import type { ProgressTab } from './interfaces/achievements';

export const AchievementsPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const [tab, setTab] = useState<ProgressTab>('achievements');
  const signedOut = (
    <>
      <p>{translate('achievements.needAccount')}</p>
      <AccountForm />
    </>
  );

  return (
    <PageLayout scene="history" shadeClassName={PAGE_LIST_SHADE} className={PAGE_LIST_LAYOUT}>
      <PageHeader
        onBack={() => void navigate(ROUTES.onlineMenu)}
        title={translate('achievements.title')}
      />
      <AccountGate signedOut={signedOut}>
        {() => (
          <>
            <Tabs
              tabs={PROGRESS_TABS}
              current={tab}
              labelOf={(name) => translate(`achievements.tabs.${name}`)}
              onChange={setTab}
            />
            <div
              role="tabpanel"
              aria-label={translate(`achievements.tabs.${tab}`)}
              className="flex min-h-0 w-full flex-1 flex-col items-center gap-[1cqw]"
            >
              <ProgressContent tab={tab} />
            </div>
          </>
        )}
      </AccountGate>
    </PageLayout>
  );
};
