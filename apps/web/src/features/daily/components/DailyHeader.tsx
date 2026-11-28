import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useNextChallengeCountdown } from '../hooks/useNextChallengeCountdown';

interface DailyHeaderProps {
  date: string;
}

export const DailyHeader = ({ date }: DailyHeaderProps) => {
  const { t: translate, i18n } = useTranslation();
  const countdown = useNextChallengeCountdown();
  const day = new Date(`${date}T12:00:00Z`).toLocaleDateString(i18n.language, {
    dateStyle: 'long',
    timeZone: 'UTC',
  });

  return (
    <m.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="flex flex-col items-center gap-[0.4cqw] text-center [text-shadow:0_0.1cqw_0.3cqw_#000]"
    >
      <h1 className="text-[2.4cqw] text-gold">{translate('daily.title')}</h1>
      <p className="flex items-center gap-[1cqw] text-[1.1cqw] tracking-[0.3em] text-gold-light uppercase">
        <span aria-hidden className="h-px w-[5cqw] bg-gradient-to-r from-transparent to-frame" />
        {day}
        <span aria-hidden className="h-px w-[5cqw] bg-gradient-to-l from-transparent to-frame" />
      </p>
      <p className="max-w-[62cqw] text-[1.05cqw] text-tan">{translate('daily.intro')}</p>
      <p className="text-[0.95cqw] text-tan/80">
        {translate('daily.nextChallenge', { time: countdown })}
      </p>
    </m.header>
  );
};
