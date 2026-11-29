import { useQuery } from '@tanstack/react-query';
import { Eye, RefreshCw, Tv } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useOnlineStore } from '../store/online.store';
import { LIVE_ROOMS_REFRESH_MS } from '../constants/online';
import { liveRoomDetails } from '../lib/room';

interface LiveMatchesProps {
  disabled: boolean;
}

export const LiveMatches = ({ disabled }: LiveMatchesProps) => {
  const { t: translate } = useTranslation();
  const liveRooms = useOnlineStore((store) => store.liveRooms);
  const watch = useOnlineStore((store) => store.watch);
  const { data: rooms, refetch } = useQuery({
    queryKey: ['online', 'live-rooms'],
    queryFn: liveRooms,
    refetchInterval: LIVE_ROOMS_REFRESH_MS,
  });

  return (
    <section
      aria-labelledby="live-matches"
      className="lobby-card w-[72cqw] items-stretch gap-[0.6cqw] px-[1.6cqw] pt-[1.1cqw] pb-[1.1cqw] text-left"
    >
      <header className="flex items-center gap-[0.7cqw]">
        <span
          aria-hidden
          className={rooms?.length ? 'live-dot' : 'size-[0.6cqw] rounded-full bg-tan/40'}
        />
        <h2 id="live-matches" className="font-display text-[1.3cqw] text-gold">
          {translate('online.live')}
        </h2>
        {!!rooms?.length && <span className="round-chip text-tan">{rooms.length}</span>}
        <button
          type="button"
          aria-label={translate('online.refresh')}
          title={translate('online.refresh')}
          onClick={() => void refetch()}
          className="deck-action ml-auto"
        >
          <RefreshCw aria-hidden className="size-[1cqw]" />
        </button>
      </header>
      {rooms && !rooms.length && (
        <p className="flex items-center justify-center gap-[0.5cqw] py-[0.6cqw] text-[1cqw] text-tan/80">
          <Tv aria-hidden className="size-[1.2cqw]" />
          {translate('online.noLive')}
        </p>
      )}
      {!!rooms?.length && (
        <ul className="flex max-h-[11cqw] flex-col gap-[0.4cqw] overflow-y-auto pr-[0.3cqw]">
          {rooms.map((room) => (
            <li key={room.code} className="live-row">
              <span className="min-w-0 flex-1 truncate text-[1.05cqw] text-parchment">
                {translate('online.liveMatch', { p1: room.names.p1, p2: room.names.p2 })}
              </span>
              <span className="truncate text-[0.9cqw] text-tan">
                {liveRoomDetails(translate, room)}
              </span>
              <button
                type="button"
                disabled={disabled}
                aria-label={translate('online.watchMatch', {
                  p1: room.names.p1,
                  p2: room.names.p2,
                })}
                onClick={() => void watch(room.code)}
                className="lobby-link shrink-0 text-[1cqw]"
              >
                <Eye aria-hidden className="size-[1.1cqw]" />
                {translate('online.watch')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
