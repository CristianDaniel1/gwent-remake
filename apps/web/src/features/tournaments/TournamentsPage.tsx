import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountForm, AccountGate } from '@/features/account';
import { ROUTES } from '@/shared/constants/routes';
import { PageHeader } from '@/shared/ui/PageHeader';
import { PageLayout } from '@/shared/ui/PageLayout';
import { CreateTournamentForm } from './components/CreateTournamentForm';
import { JoinTournamentForm } from './components/JoinTournamentForm';
import { MyTournamentList } from './components/MyTournamentList';
import { TOURNAMENT_PAGE_LAYOUT, TOURNAMENT_PAGE_SHADE } from './constants/styles';

export const TournamentsPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const signedOut = (
    <>
      <p>{translate('tournaments.needAccount')}</p>
      <AccountForm />
    </>
  );

  return (
    <PageLayout
      scene="online"
      shadeClassName={TOURNAMENT_PAGE_SHADE}
      className={TOURNAMENT_PAGE_LAYOUT}
    >
      <PageHeader
        onBack={() => void navigate(ROUTES.onlineMenu)}
        title={translate('tournaments.title')}
        subtitle={translate('tournaments.intro')}
      />
      <AccountGate signedOut={signedOut}>
        {() => (
          <div className="flex items-start gap-[2cqw] upright:w-full upright:flex-col upright:items-stretch">
            <div className="w-[44cqw] upright:w-full">
              <CreateTournamentForm />
            </div>
            <div className="flex w-[30cqw] flex-col gap-[2cqw] upright:w-full">
              <JoinTournamentForm />
              <MyTournamentList />
            </div>
          </div>
        )}
      </AccountGate>
    </PageLayout>
  );
};
