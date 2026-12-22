import { dailyScore } from '@gwent/shared';
import { useEffect } from 'react';
import { useProfile, useServerStatus } from '@/features/account';
import type { RequestState } from '@/shared/interfaces/request-state';
import { IS_DEMO } from '@/shared/config/env';
import { useSubmitDaily } from '../api/queries';
import type { DailyAttempt, DailySubmissionStatus } from '../interfaces/progress';
import { useDailyProgressStore } from '../store/daily-progress.store';

const recorded = new WeakSet<object>();
const submitted = new WeakSet<object>();

interface SubmissionInput {
  finished: boolean;
  won: boolean;
  online: boolean;
  hasProfile: boolean;
  submit: RequestState;
}

const submissionStatus = ({
  finished,
  won,
  online,
  hasProfile,
  submit,
}: SubmissionInput): DailySubmissionStatus => {
  if (!finished) return 'idle';
  if (!won) return 'lost';
  if (!online) return IS_DEMO ? 'local' : 'offline';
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
 * @returns The margin of the attempt (null until it ends), the ranking status and the card the
 * first win of the day gave and the achievements unlocked.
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
    if (!attempt || !finished || recorded.has(attempt.origin)) return;
    recorded.add(attempt.origin);
    recordAttempt(date, won ? score : null);
  }, [attempt, finished, won, score, date, recordAttempt]);

  useEffect(() => {
    if (!attempt || !won || !online || !profile || submitted.has(attempt.origin)) return;
    submitted.add(attempt.origin);
    mutate(attempt.actions);
  }, [attempt, won, online, profile, mutate]);

  return {
    score,
    status: submissionStatus({ finished, won, online, hasProfile: !!profile, submit }),
    reward: submit.data?.reward,
    achievements: submit.data?.achievements ?? [],
  };
};
