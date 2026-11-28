import { useEffect, useState } from 'react';
import { DAILY_COUNTDOWN_TICK_MS } from '../constants/daily';
import { timeUntilNextChallenge } from '../lib/progress';

/**
 * Counts down to the next daily challenge, updating every second.
 *
 * @returns The time left as HH:MM:SS.
 */
export const useNextChallengeCountdown = () => {
  const [left, setLeft] = useState(() => timeUntilNextChallenge(new Date()));
  useEffect(() => {
    const timer = setInterval(
      () => setLeft(timeUntilNextChallenge(new Date())),
      DAILY_COUNTDOWN_TICK_MS,
    );
    return () => clearInterval(timer);
  }, []);
  return left;
};
