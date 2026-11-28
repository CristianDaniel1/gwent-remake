import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountForm, useAccount } from '@/features/server';
import { ONLINE_MENU_PATH } from '@/shared/constants/routes';
import { BackButton } from '@/shared/ui/BackButton';
import { Stage } from '@/shared/ui/Stage';
import { CreateTournamentForm } from './components/CreateTournamentForm';
import { JoinTournamentForm } from './components/JoinTournamentForm';
import { MyTournamentList } from './components/MyTournamentList';

export const TournamentsPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const { online, checking, failed, profile } = useAccount();

  const content = () => {
    if (checking) return null;
    if (!online) return <p className="max-w-[40cqw] text-center">{translate('server.offline')}</p>;
    if (failed) return <p role="alert">{translate('server.error')}</p>;
    if (!profile) {
      return (
        <>
          <p>{translate('tournaments.needAccount')}</p>
          <AccountForm />
        </>
      );
    }
    return (
      <>
        <JoinTournamentForm />
        <div className="flex items-start gap-[3cqw]">
          <CreateTournamentForm />
          <MyTournamentList />
        </div>
      </>
    );
  };

  return (
    <Stage scene="online">
      <div className="absolute inset-0 flex flex-col items-center gap-[1.2cqw] overflow-y-auto bg-black/80 px-[4cqw] py-[3cqw]">
        <BackButton onClick={() => void navigate(ONLINE_MENU_PATH)} />
        <h1 className="text-[2.4cqw] text-gold">{translate('tournaments.title')}</h1>
        <p className="max-w-[55cqw] text-center text-[1cqw] text-[tan]">
          {translate('tournaments.intro')}
        </p>
        {content()}
      </div>
    </Stage>
  );
};
