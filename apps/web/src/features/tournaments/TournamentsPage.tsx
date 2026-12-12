import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountForm, useAccount } from '@/features/account';
import { ONLINE_MENU_PATH } from '@/shared/constants/routes';
import { LoadingState } from '@/shared/ui/LoadingState';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Stage } from '@/shared/ui/Stage';
import { CreateTournamentForm } from './components/CreateTournamentForm';
import { JoinTournamentForm } from './components/JoinTournamentForm';
import { MyTournamentList } from './components/MyTournamentList';

export const TournamentsPage = () => {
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
    if (!profile) {
      return (
        <>
          <p>{translate('tournaments.needAccount')}</p>
          <AccountForm />
        </>
      );
    }
    return (
      <div className="flex items-start gap-[2cqw]">
        <div className="w-[44cqw]">
          <CreateTournamentForm />
        </div>
        <div className="flex w-[30cqw] flex-col gap-[2cqw]">
          <JoinTournamentForm />
          <MyTournamentList />
        </div>
      </div>
    );
  };

  return (
    <Stage scene="online">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_25%,rgba(0,0,0,0.5),rgba(0,0,0,0.9)_80%)]"
      />
      <div className="absolute inset-0 flex flex-col items-center gap-[1.4cqw] overflow-y-auto px-[4cqw] py-[2.4cqw]">
        <PageHeader
          onBack={() => void navigate(ONLINE_MENU_PATH)}
          title={translate('tournaments.title')}
          subtitle={translate('tournaments.intro')}
        />
        {content()}
      </div>
    </Stage>
  );
};
