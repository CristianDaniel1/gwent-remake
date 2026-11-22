import { validateDeck } from '@gwent/engine';
import type { Profile, Tournament, TournamentMatch } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { selectCurrentDeck, useDecksStore } from '@/features/deck-builder';
import { useOnlineStore } from '@/features/online';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { Button } from '@/shared/ui/Button';
import { FactionShield } from '@/shared/ui/FactionShield';
import { useClaimWalkover } from '../api/queries';
import { canClaimWalkover } from '../lib/bracket-view';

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
          <p role="status" className="animate-pulse">
            {translate('tournaments.waitingOpponent', { name: opponent?.name ?? '' })}
          </p>
          <Button onClick={leave}>{translate('tournaments.leaveRoom')}</Button>
        </>
      );
    }
    if (!deckIsValid) {
      return (
        <>
          <p>{translate('online.needDeck')}</p>
          <Button onClick={() => void navigate('/deck-builder')}>
            {translate('online.toDeckBuilder')}
          </Button>
        </>
      );
    }
    return (
      <>
        <p className="flex items-center gap-[0.4cqw] text-[1cqw] text-[tan]">
          <FactionShield faction={deck.faction} className="size-[1.4cqw]" />
          {translate('online.deckInfo', { faction: factionText(deck.faction) })}
        </p>
        <Button
          disabled={phase === 'connecting'}
          onClick={() => void playTournament(match.id, profile.name, deck)}
        >
          {translate('tournaments.play')}
        </Button>
      </>
    );
  };

  return (
    <section
      aria-labelledby="my-match"
      className="flex flex-col items-center gap-[0.5cqw] rounded border border-gold/60 bg-ink/80 px-[1.5cqw] py-[0.8cqw]"
    >
      <h2 id="my-match" className="text-[1.3cqw] text-gold">
        {translate('tournaments.yourMatch', { name: opponent?.name ?? '' })}
      </h2>
      {action()}
      {error && <p role="alert">{translate(`online.error.${error}`)}</p>}
      {canClaimWalkover(match, profile.id, checkedAt) && (
        <Button disabled={claim.isPending} onClick={() => claim.mutate(match.id)}>
          {translate('tournaments.claim')}
        </Button>
      )}
    </section>
  );
};
