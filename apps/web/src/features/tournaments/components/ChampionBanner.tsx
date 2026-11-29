import { Trophy } from 'lucide-react';
import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { CHAMPION_REVEAL_TRANSITION } from '../constants/tournaments';

interface ChampionBannerProps {
  name: string;
}

export const ChampionBanner = ({ name }: ChampionBannerProps) => {
  const { t: translate } = useTranslation();
  return (
    <m.section
      role="status"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={CHAMPION_REVEAL_TRANSITION}
      className="champion-banner"
    >
      <span className="sr-only">{translate('tournaments.champion', { name })}</span>
      <span aria-hidden className="champion-medal">
        <Trophy className="size-[2.2cqw]" />
      </span>
      <span aria-hidden className="flex flex-col items-start gap-[0.4cqw]">
        <span className="text-[0.9cqw] tracking-[0.35em] text-tan uppercase">
          {translate('tournaments.championLabel')}
        </span>
        <span className="champion-name">{name}</span>
      </span>
    </m.section>
  );
};
