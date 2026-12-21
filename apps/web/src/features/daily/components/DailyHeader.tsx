import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';

interface DailyHeaderProps {
  date: string;
}

export const DailyHeader = ({ date }: DailyHeaderProps) => {
  const { t: translate, i18n } = useTranslation();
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
      <h1 className="page-title">{translate('daily.title')}</h1>
      <p className="flex items-center gap-[1cqw] text-body-lg tracking-[0.3em] whitespace-nowrap text-gold-light uppercase upright:tracking-[0.12em]">
        <span
          aria-hidden
          className="h-px w-[5cqw] bg-gradient-to-r from-transparent to-frame upright:w-[2.4cqw]"
        />
        {day}
        <span
          aria-hidden
          className="h-px w-[5cqw] bg-gradient-to-l from-transparent to-frame upright:w-[2.4cqw]"
        />
      </p>
      <p className="max-w-[62cqw] text-body-lg text-balance text-tan upright:max-w-full upright:text-body">
        {translate('daily.intro')}
      </p>
    </m.header>
  );
};
