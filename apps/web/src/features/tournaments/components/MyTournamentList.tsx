import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useMyTournaments } from '../api/queries';

export const MyTournamentList = () => {
  const { t: translate } = useTranslation();
  const tournaments = useMyTournaments();

  if (tournaments.isError) return <p role="alert">{translate('server.error')}</p>;
  if (!tournaments.data) return null;
  return (
    <section aria-labelledby="my-tournaments" className="flex flex-col items-center gap-[0.4cqw]">
      <h2 id="my-tournaments" className="text-[1.3cqw] text-gold">
        {translate('tournaments.mine')}
      </h2>
      {!tournaments.data.length && <p>{translate('tournaments.none')}</p>}
      <ul className="flex flex-col gap-[0.3cqw] text-[1.05cqw]">
        {tournaments.data.map((tournament) => (
          <li key={tournament.code}>
            <Link
              to={`/tournaments/${tournament.code}`}
              className="text-parchment underline-offset-2 hover:text-gold hover:underline"
            >
              {translate('tournaments.summary', {
                name: tournament.name,
                code: tournament.code,
                players: tournament.players,
                slots: tournament.slots,
                status: translate(`tournaments.status.${tournament.status}`),
              })}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
