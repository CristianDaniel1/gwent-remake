import { useTranslation } from 'react-i18next';
import { useNextChallengeCountdown } from '../hooks/useNextChallengeCountdown';

export const DailyCountdown = () => {
  const { t: translate } = useTranslation();
  const countdown = useNextChallengeCountdown();
  return (
    <p className="text-body text-tan tabular-nums">
      {translate('daily.nextChallenge', { time: countdown })}
    </p>
  );
};
