import { dailyScore } from '@gwent/shared';
import { useEffect } from 'react';
import { useProfile, useServerStatus, useSubmitDaily } from '@/features/server';
import type { DailyAttempt, DailySubmissionStatus } from '../interfaces/progress';
import { useDailyProgressStore } from '../store/daily-progress.store';

const handled = new WeakSet<object>();

const submissionStatus = (
  finished: boolean,
  won: boolean,
  online: boolean,
  hasProfile: boolean,
  submit: { isPending: boolean; isError: boolean; isSuccess: boolean },
): DailySubmissionStatus => {
  if (!finished) return 'idle';
  if (!won) return 'lost';
  if (!online) return 'offline';
  if (!hasProfile) return 'noProfile';
  if (submit.isError) return 'error';
  return submit.isSuccess ? 'saved' : 'saving';
};

interface DailyResultInput {
  date: string;
  attempt: DailyAttempt | null;
}

/**
 * Records a finished daily attempt in this browser and sends a win to the server ranking.
 *
 * @param input - Challenge day and the attempt on the board.
 * @returns The margin of the attempt (null until it ends) and the ranking status.
 */
export const useDailyResult = ({ date, attempt }: DailyResultInput) => {
  const { online } = useServerStatus();
  const profile = useProfile();
  const submit = useSubmitDaily(date);
  const { mutate } = submit;
  const recordAttempt = useDailyProgressStore((store) => store.recordAttempt);
  const finished = attempt?.state.phase === 'gameOver';
  const won = finished && attempt.state.result === 'p1';
  const score = finished ? dailyScore(attempt.state) : null;

  useEffect(() => {
    if (!attempt || !finished || handled.has(attempt.origin)) return;
    handled.add(attempt.origin);
    recordAttempt(date, won ? score : null);
    if (won && online && profile) mutate(attempt.actions);
  }, [attempt, finished, won, score, date, online, profile, recordAttempt, mutate]);

  return { score, status: submissionStatus(finished, won, online, !!profile, submit) };
};
