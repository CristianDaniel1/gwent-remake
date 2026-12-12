import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ONLINE_MENU_PATH } from '@/shared/constants/routes';
import { LoadingState } from '@/shared/ui/LoadingState';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Stage } from '@/shared/ui/Stage';
import { useAccount } from './api/queries';
import { AccountBenefits } from './components/AccountBenefits';
import { AccountForm } from './components/AccountForm';
import { AccountStatus } from './components/AccountStatus';

export const AccountPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { online, checking, failed, profile } = useAccount();

  const content = () => {
    if (checking) return <LoadingState />;
    if (!online) return <p className="max-w-[40cqw] text-center">{translate('server.offline')}</p>;
    if (failed)
      return (
        <p role="alert" className="text-danger-light">
          {translate('server.error')}
        </p>
      );
    if (profile) return <AccountStatus profile={profile} />;
    return (
      <div className="flex flex-1 items-center gap-[5cqw]">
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
      <div className="absolute inset-0 flex flex-col items-center gap-[1.5cqw] overflow-y-auto px-[4cqw] py-[2cqw]">
        <PageHeader
          onBack={() => void navigate(ONLINE_MENU_PATH)}
          title={translate('account.title')}
        />
        {content()}
      </div>
    </Stage>
  );
};
