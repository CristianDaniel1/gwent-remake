import { TournamentCodeSchema } from '@gwent/shared';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { useOnlineStore } from '@/features/online';
import { AccountForm, ServerOffline, useAccount } from '@/features/account';
import { ApiRequestError } from '@/shared/api/http';
import { LoadingState } from '@/shared/ui/LoadingState';
import { PageHeader } from '@/shared/ui/PageHeader';
import { PageLayout } from '@/shared/ui/PageLayout';
import { ROUTES } from '@/shared/constants/routes';
import { useTournament } from './api/queries';
import { Bracket } from './components/Bracket';
import { ChampionBanner } from './components/ChampionBanner';
import { MyMatchPanel } from './components/MyMatchPanel';
import { PlayerList } from './components/PlayerList';
import { TournamentActions } from './components/TournamentActions';
import { TournamentHeader } from './components/TournamentHeader';
import { TOURNAMENT_PAGE_LAYOUT, TOURNAMENT_PAGE_SHADE } from './constants/styles';
import { playerName, readyMatchOf } from './lib/bracket-view';

export const TournamentPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const params = useParams();
  const code = TournamentCodeSchema.safeParse(params.code).data ?? '';
  const tournament = useTournament(code);
  const { online, checking, profile } = useAccount();
  const { phase, room, resume } = useOnlineStore(
    useShallow((store) => ({ phase: store.phase, room: store.room, resume: store.resume })),
  );

  useEffect(() => void resume(), [resume]);
  useEffect(() => {
    if (phase === 'playing' && room?.tournament === code) void navigate(ROUTES.onlineMatch);
  }, [phase, room, code, navigate]);

  const content = () => {
    if (checking) return <LoadingState />;
    if (!online) return <ServerOffline message={translate('server.offline')} />;
    const { data, error } = tournament;
    if (!data && error) {
      const isNotFound = error instanceof ApiRequestError && error.status === 404;
      return (
        <ErrorMessage>
          {translate(isNotFound ? 'tournaments.notFound' : 'server.error')}
        </ErrorMessage>
      );
    }
    if (!data) return <LoadingState />;
    const myMatch = profile && readyMatchOf(data, profile.id);
    const champion = playerName(data, data.winnerId);
    const actions = profile ? (
      <TournamentActions tournament={data} profileId={profile.id} />
    ) : (
      <p className="text-center text-body text-tan">{translate('tournaments.needAccount')}</p>
    );
    return (
      <>
        <TournamentHeader tournament={data} />
        {champion && <ChampionBanner name={champion} />}
        {data.matches.length ? (
          <div className="flex w-full items-start justify-center gap-[2.4cqw] upright:flex-col upright:items-stretch">
            <aside className="flex w-[21cqw] shrink-0 flex-col gap-[1.2cqw] upright:w-full">
              {myMatch && profile && (
                <MyMatchPanel
                  tournament={data}
                  match={myMatch}
                  profile={profile}
                  checkedAt={tournament.dataUpdatedAt}
                />
              )}
              <PlayerList tournament={data} />
            </aside>
            <Bracket tournament={data} profileId={profile?.id} />
          </div>
        ) : (
          <div className="lobby-card w-[36cqw] max-w-full gap-[1.2cqw]">
            <PlayerList tournament={data} />
            {actions}
          </div>
        )}
        {!profile && <AccountForm />}
      </>
    );
  };

  return (
    <PageLayout
      scene="online"
      shadeClassName={TOURNAMENT_PAGE_SHADE}
      className={TOURNAMENT_PAGE_LAYOUT}
    >
      <PageHeader
        onBack={() => void navigate(ROUTES.tournaments)}
        backLabel={translate('tournaments.back')}
      />
      {content()}
    </PageLayout>
  );
};
