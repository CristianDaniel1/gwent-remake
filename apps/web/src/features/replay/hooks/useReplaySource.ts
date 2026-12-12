import { ReplayFileSchema, type ReplayFile } from '@gwent/shared';
import { useLocation } from 'react-router';
import { useProfile } from '@/features/account';
import { LOCAL_REPLAY_ID } from '@/shared/constants/routes';
import { useMatchDetail } from '../api/queries';
import { fromMatchDetail } from '../lib/replay-file';

/**
 * Loads the replay from the navigation state or from the server.
 *
 * @param id - Saved match id, or "local".
 * @returns The replay and its loading state.
 */
export const useReplaySource = (id: string) => {
  const location = useLocation();
  const profile = useProfile();
  const isLocal = id === LOCAL_REPLAY_ID;
  const detail = useMatchDetail(isLocal ? null : id);

  const readReplay = (): ReplayFile | null => {
    if (isLocal) {
      const parsed = ReplayFileSchema.safeParse(location.state);
      return parsed.success ? parsed.data : null;
    }
    return detail.data ? fromMatchDetail(detail.data, profile?.name ?? '') : null;
  };
  const replay = readReplay();

  return { replay, isLocal, loading: !isLocal && detail.isPending };
};
