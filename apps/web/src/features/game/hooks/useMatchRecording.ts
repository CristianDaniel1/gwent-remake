import { useEffect } from 'react';
import { useProfile, useRecordMatch, useServerStatus } from '@/features/server';
import type { BoardMatch } from '../interfaces/match';
import type { MatchSetup } from '../interfaces/setup';
import type { RecordingStatus } from '../interfaces/recording';

const recorded = new WeakSet<MatchSetup>();

/**
 * Sends a finished match against the computer to the server history (puzzles are not recorded).
 *
 * @param match - Match on the board.
 * @returns The sending status.
 */
export const useMatchRecording = (match: BoardMatch | null): RecordingStatus => {
  const { online } = useServerStatus();
  const profile = useProfile();
  const record = useRecordMatch();
  const local = match?.mode === 'local' ? match : null;
  const setup = local?.origin.kind === 'setup' ? local.origin.setup : null;
  const finished = !!setup && local?.state.phase === 'gameOver';

  useEffect(() => {
    if (!local || !setup || !finished || !online || !profile || recorded.has(setup)) return;
    recorded.add(setup);
    record.mutate({
      seed: setup.seed,
      decks: setup.decks,
      mutators: [...(setup.mutators ?? [])],
      actions: local.actions,
    });
  }, [local, setup, finished, online, profile, record]);

  if (!finished) return 'idle';
  if (!online) return 'offline';
  if (!profile) return 'noProfile';
  if (record.isPending) return 'saving';
  if (record.isError) return 'error';
  return record.isSuccess || (setup && recorded.has(setup)) ? 'saved' : 'saving';
};
