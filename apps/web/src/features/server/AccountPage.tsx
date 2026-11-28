import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ONLINE_MENU_PATH } from '@/shared/constants/routes';
import { BackButton } from '@/shared/ui/BackButton';
import { Stage } from '@/shared/ui/Stage';
import { useAccount } from './api/queries';
import { AccountForm } from './components/AccountForm';
import { AccountStatus } from './components/AccountStatus';

export const AccountPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { online, checking, failed, profile } = useAccount();

  const content = () => {
    if (checking) return null;
    if (!online) return <p className="max-w-[40cqw] text-center">{translate('server.offline')}</p>;
    if (failed) return <p role="alert">{translate('server.error')}</p>;
    if (profile) return <AccountStatus profile={profile} />;
    return <AccountForm />;
  };

  return (
    <Stage scene="history">
      <div className="absolute inset-0 flex flex-col items-center gap-[1.5cqw] overflow-y-auto bg-black/80 px-[4cqw] py-[3cqw]">
        <BackButton onClick={() => void navigate(ONLINE_MENU_PATH)} />
        <h1 className="text-[2.4cqw] text-gold">{translate('account.title')}</h1>
        {content()}
      </div>
    </Stage>
  );
};
