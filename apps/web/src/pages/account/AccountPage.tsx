import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountBenefits, AccountForm, AccountGate, AccountStatus } from '@/features/account';
import { ROUTES } from '@/shared/constants/routes';
import { PageHeader } from '@/shared/ui/PageHeader';
import { PageLayout } from '@/shared/ui/PageLayout';
import { AccountStats } from './AccountStats';

export const AccountPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const signedOut = (
    <div className="flex flex-1 items-center gap-[5cqw] upright:flex-col upright:gap-[2.4cqw] upright:pt-[1cqw]">
      <AccountBenefits />
      <AccountForm hideIntro />
    </div>
  );

  return (
    <PageLayout
      scene="history"
      shadeClassName="bg-[radial-gradient(ellipse_at_50%_40%,rgba(0,0,0,0.5),rgba(0,0,0,0.92)_80%)]"
      className="gap-[1.5cqw] overflow-y-auto py-[2cqw]"
    >
      <PageHeader
        onBack={() => void navigate(ROUTES.onlineMenu)}
        title={translate('account.title')}
      />
      <AccountGate signedOut={signedOut}>
        {(profile) => <AccountStatus profile={profile} stats={<AccountStats />} />}
      </AccountGate>
    </PageLayout>
  );
};
