import { useEffect } from 'react';
import { useProfile, useServerStatus } from '@/features/account';
import { useRecordMatch } from '../api/queries';
import type { BoardMatch } from '../interfaces/match';
import type { MatchSetup } from '../interfaces/setup';
import type { MatchRecording, RecordingStatus } from '../interfaces/recording';

const recorded = new WeakSet<MatchSetup>();

const recordingStatus = (
  finished: boolean,
  online: boolean,
  hasProfile: boolean,
  request: { isPending: boolean; isError: boolean; isSuccess: boolean },
  wasRecorded: boolean,
): RecordingStatus => {
  if (!finished) return 'idle';
  if (!online) return 'offline';
  if (!hasProfile) return 'noProfile';
  if (request.isPending) return 'saving';
  if (request.isError) return 'error';
  return request.isSuccess || wasRecorded ? 'saved' : 'saving';
};

/**
 * Sends a finished match against the computer to the server history.
 *
 * @param match - Match on the board.
 * @returns The sending status, the card the win gave and the achievements unlocked.
 */
export const useMatchRecording = (match: BoardMatch | null): MatchRecording => {
  const { online } = useServerStatus();
  const profile = useProfile();
  const record = useRecordMatch();
  const { mutate } = record;
  const local = match?.mode === 'local' ? match : null;
  const setup = local?.origin.kind === 'setup' ? local.origin.setup : null;
  const finished = !!setup && local?.state.phase === 'gameOver';

  useEffect(() => {
    if (!local || !setup || !finished || !online || !profile || recorded.has(setup)) return;
    recorded.add(setup);
    mutate({
      seed: setup.seed,
      decks: setup.decks,
      mutators: [...(setup.mutators ?? [])],
      actions: local.actions,
      ...(setup.campaignOpponent && { campaignOpponent: setup.campaignOpponent }),
    });
  }, [local, setup, finished, online, profile, mutate]);

  const wasRecorded = !!setup && recorded.has(setup);
  const status = recordingStatus(finished, online, !!profile, record, wasRecorded);
  return {
    status,
    reward: record.data?.reward,
    campaignReward: record.data?.campaignReward,
    achievements: record.data?.achievements ?? [],
  };
};
