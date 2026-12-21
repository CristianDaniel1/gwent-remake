import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountForm, ServerOffline, useAccount } from '@/features/account';
import { ROUTES } from '@/shared/constants/routes';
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
          <p>{translate('tournaments.needAccount')}</p>
          <AccountForm />
        </>
      );
    }
    return (
      <div className="flex items-start gap-[2cqw] upright:w-full upright:flex-col upright:items-stretch">
        <div className="w-[44cqw] upright:w-full">
          <CreateTournamentForm />
        </div>
        <div className="flex w-[30cqw] flex-col gap-[2cqw] upright:w-full">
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
      <div className="absolute inset-0 flex flex-col items-center gap-[1.4cqw] overflow-y-auto px-[4cqw] py-[2.4cqw] upright:px-[1.2cqw] upright:pt-[4.2cqw]">
        <PageHeader
          onBack={() => void navigate(ROUTES.onlineMenu)}
          title={translate('tournaments.title')}
          subtitle={translate('tournaments.intro')}
        />
        {content()}
      </div>
    </Stage>
  );
};
