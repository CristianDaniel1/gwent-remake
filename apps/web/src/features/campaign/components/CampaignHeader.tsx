import { CAMPAIGN_OPPONENTS } from '@gwent/engine';
import { Crown } from 'lucide-react';
import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useAccount } from '@/features/account';

interface CampaignHeaderProps {
  beaten: number;
}

export const CampaignHeader = ({ beaten }: CampaignHeaderProps) => {
  const { t: translate } = useTranslation();
  const { profile, checking } = useAccount();
  const isChampion = beaten >= CAMPAIGN_OPPONENTS.length;

  return (
    <m.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="flex flex-col items-center gap-[0.5cqw] text-center [text-shadow:0_0.1cqw_0.3cqw_#000]"
    >
      <h1 className="page-title">{translate('campaign.title')}</h1>
      <p className="max-w-[62cqw] text-body-lg text-balance text-tan upright:max-w-full upright:text-body">
        {translate('campaign.intro')}
      </p>
      {!checking && !profile && (
        <p className="max-w-[62cqw] text-body text-tan/70 upright:max-w-full upright:text-small">
          {translate('campaign.noAccount')}
        </p>
      )}
      <p className="mt-[0.3cqw] flex items-center gap-[1cqw] text-body-lg tracking-[0.3em] whitespace-nowrap text-gold-light uppercase upright:tracking-[0.12em]">
        <span
          aria-hidden
          className="h-px w-[5cqw] bg-gradient-to-r from-transparent to-frame upright:w-[2.4cqw]"
        />
        {isChampion && <Crown aria-hidden className="size-[1.3cqw] text-gold" />}
        {isChampion
          ? translate('campaign.champion')
          : translate('campaign.progress', { beaten, total: CAMPAIGN_OPPONENTS.length })}
        <span
          aria-hidden
          className="h-px w-[5cqw] bg-gradient-to-l from-transparent to-frame upright:w-[2.4cqw]"
        />
      </p>
    </m.header>
  );
};
