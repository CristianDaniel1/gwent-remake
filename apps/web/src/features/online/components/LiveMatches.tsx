import { useQuery } from '@tanstack/react-query';
import { Eye, RefreshCw, Tv } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { IconButton } from '@/shared/ui/IconButton';
import { useOnlineStore } from '../store/online.store';
import { LIVE_ROOMS_REFRESH_MS } from '../constants/online';
import { ONLINE_QUERY_KEYS } from '../constants/query-keys';
import { liveRoomDetails } from '../lib/room';

interface LiveMatchesProps {
  disabled: boolean;
}

export const LiveMatches = ({ disabled }: LiveMatchesProps) => {
  const { t: translate } = useTranslation();
  const liveRooms = useOnlineStore((store) => store.liveRooms);
  const watch = useOnlineStore((store) => store.watch);
  const {
    data: rooms,
    isError,
    refetch,
  } = useQuery({
    queryKey: ONLINE_QUERY_KEYS.liveRooms,
    queryFn: liveRooms,
    refetchInterval: LIVE_ROOMS_REFRESH_MS,
  });

  return (
    <section
      aria-labelledby="live-matches"
      className="lobby-card w-[72cqw] items-stretch gap-[0.6cqw] px-[1.6cqw] pt-[1.1cqw] pb-[1.1cqw] text-left upright:w-full"
    >
      <header className="flex items-center gap-[0.7cqw]">
        <span
          aria-hidden
          className={rooms?.length ? 'live-dot' : 'size-[0.6cqw] rounded-full bg-tan/40'}
        />
        <h2 id="live-matches" className="font-display text-lead text-gold-light">
          {translate('online.live')}
        </h2>
        {!!rooms?.length && <span className="round-chip text-tan">{rooms.length}</span>}
        <IconButton
          icon={RefreshCw}
          label={translate('online.refresh')}
          onClick={() => void refetch()}
          className="ml-auto"
        />
      </header>
      {!rooms && isError && <ErrorMessage className="text-body" />}
      {rooms && !rooms.length && (
        <EmptyState compact icon={Tv} title={translate('online.noLive')} />
      )}
      {!!rooms?.length && (
        <ul className="flex max-h-[11cqw] flex-col gap-[0.4cqw] overflow-y-auto pr-[0.3cqw]">
          {rooms.map((room) => (
            <li key={room.code} className="live-row">
              <span className="min-w-0 flex-1 truncate text-body text-parchment">
                {translate('online.liveMatch', { p1: room.names.p1, p2: room.names.p2 })}
              </span>
              <span className="truncate text-small text-tan">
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
                className="text-link shrink-0 text-body"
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
