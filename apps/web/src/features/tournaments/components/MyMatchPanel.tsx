import { validateDeck } from '@gwent/engine';
import type { Profile, Tournament, TournamentMatch } from '@gwent/shared';
import { Swords } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { selectCurrentDeck, useDecksStore } from '@/features/deck-builder';
import { useOnlineStore } from '@/features/online';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { Button } from '@/shared/ui/Button';
import { WaitingStatus } from '@/shared/ui/WaitingStatus';
import { FactionShield } from '@/shared/ui/FactionShield';
import { ROUTES } from '@/shared/constants/routes';
import { useClaimWalkover } from '../api/queries';
import { canClaimWalkover } from '../lib/bracket-view';
import { PlayerCrest } from './PlayerCrest';

interface MyMatchPanelProps {
  tournament: Tournament;
  match: TournamentMatch;
  profile: Profile;
  /** When the tournament was last read, in epoch milliseconds. */
  checkedAt: number;
}

export const MyMatchPanel = ({ tournament, match, profile, checkedAt }: MyMatchPanelProps) => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const factionText = useFactionText();
  const deck = useDecksStore(selectCurrentDeck);
  const claim = useClaimWalkover(tournament.code);
  const { phase, room, error, playTournament, leave } = useOnlineStore(
    useShallow((store) => ({
      phase: store.phase,
      room: store.room,
      error: store.error,
      playTournament: store.playTournament,
      leave: store.leave,
    })),
  );
  const opponent = match.playerA?.id === profile.id ? match.playerB : match.playerA;
  const waiting = phase === 'waiting' && room?.tournament === tournament.code;
  const deckIsValid = !validateDeck(deck).length;

  const action = () => {
    if (waiting) {
      return (
        <>
          <WaitingStatus
            text={translate('tournaments.waitingOpponent', { name: opponent?.name ?? '' })}
          />
          <Button onClick={leave}>{translate('tournaments.leaveRoom')}</Button>
        </>
      );
    }
    if (!deckIsValid) {
      return (
        <>
          <p>{translate('online.needDeck')}</p>
          <Button variant="primary" onClick={() => void navigate(ROUTES.deckBuilder)}>
            {translate('online.toDeckBuilder')}
          </Button>
        </>
      );
    }
    return (
      <>
        <p className="flex items-center gap-[0.4cqw] text-body text-tan">
          <FactionShield faction={deck.faction} className="size-[1.4cqw]" />
          {translate('online.deckInfo', { faction: factionText(deck.faction) })}
        </p>
        <Button
          variant="primary"
          disabled={phase === 'connecting'}
          onClick={() => void playTournament({ matchId: match.id, name: profile.name, deck })}
        >
          {translate('tournaments.play')}
        </Button>
      </>
    );
  };

  return (
    <section aria-labelledby="my-match" className="lobby-card w-full gap-[0.7cqw]">
      <h2 id="my-match" className="lobby-card-title text-lead">
        {translate('tournaments.yourMatch', { name: opponent?.name ?? '' })}
      </h2>
      <p aria-hidden className="flex w-full items-center justify-center gap-[0.8cqw] text-body">
        <span className="flex min-w-0 items-center gap-[0.4cqw] text-gold-light">
          <PlayerCrest name={profile.name} />
          <span className="truncate">{profile.name}</span>
        </span>
        <Swords className="size-[1.4cqw] shrink-0 text-gold" />
        <span className="flex min-w-0 items-center gap-[0.4cqw] text-parchment">
          <PlayerCrest name={opponent?.name ?? '?'} />
          <span className="truncate">{opponent?.name}</span>
        </span>
      </p>
      {action()}
      {error && (
        <p role="alert" className="text-danger-light">
          {translate(`online.error.${error}`)}
        </p>
      )}
      {canClaimWalkover(match, profile.id, checkedAt) && (
        <Button disabled={claim.isPending} onClick={() => claim.mutate(match.id)}>
          {translate('tournaments.claim')}
        </Button>
      )}
    </section>
  );
};
