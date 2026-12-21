import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { LoadingState } from '@/shared/ui/LoadingState';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Stage } from '@/shared/ui/Stage';
import {
  AccountBenefits,
  AccountForm,
  AccountStatus,
  ServerOffline,
  useAccount,
} from '@/features/account';
import { AccountStats } from './AccountStats';

export const AccountPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { online, checking, failed, profile } = useAccount();

  const content = () => {
    if (checking) return <LoadingState />;
    if (!online) return <ServerOffline message={translate('server.offline')} />;
    if (failed)
      return (
        <p role="alert" className="text-danger-light">
          {translate('server.error')}
        </p>
      );
    if (profile) return <AccountStatus profile={profile} stats={<AccountStats />} />;
    return (
      <div className="flex flex-1 items-center gap-[5cqw] upright:flex-col upright:gap-[2.4cqw] upright:pt-[1cqw]">
        <AccountBenefits />
        <AccountForm hideIntro />
      </div>
    );
  };

  return (
    <Stage scene="history">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(0,0,0,0.5),rgba(0,0,0,0.92)_80%)]"
      />
      <div className="absolute inset-0 flex flex-col items-center gap-[1.5cqw] overflow-y-auto px-[4cqw] py-[2cqw] upright:px-[1.2cqw] upright:pt-[4.2cqw]">
        <PageHeader
          onBack={() => void navigate(ROUTES.onlineMenu)}
          title={translate('account.title')}
        />
        {content()}
      </div>
    </Stage>
  );
};
