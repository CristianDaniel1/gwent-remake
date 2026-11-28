import { CAMPAIGN_OPPONENTS, findCardDef, type CampaignOpponent } from '@gwent/engine';
import { Check, Lock } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { mutatorText } from '@/shared/i18n/mutator-text';
import { useCardText } from '@/shared/i18n/useCardText';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { FactionShield } from '@/shared/ui/FactionShield';
import { GameCard } from '@/shared/ui/GameCard';
import { OPPONENT_DETAILS_SHIFT_PX, OPPONENT_DETAILS_TRANSITION } from '../constants/campaign';
import { CHALLENGE_NUMERALS } from '../data/campaign';
import { useOpponentText } from '../hooks/useOpponentText';
import { campaignDeckPath } from '../lib/campaign-paths';
import type { OpponentStatus } from '../interfaces/campaign';
import { DifficultySkulls } from '@/shared/ui/DifficultySkulls';
import { OpponentReward } from './OpponentReward';

interface OpponentDetailsProps {
  opponent: CampaignOpponent;
  status: OpponentStatus;
}

export const OpponentDetails = ({ opponent, status }: OpponentDetailsProps) => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const cardText = useCardText();
  const opponentText = useOpponentText();
  const leader = findCardDef(opponent.leader);
  const name = opponentText(opponent.id, 'name');
  const index = CAMPAIGN_OPPONENTS.indexOf(opponent);
  const rules = opponent.mutators.map((id) => mutatorText(translate, id));

  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.section
        key={opponent.id}
        aria-label={name}
        initial={{ opacity: 0, x: OPPONENT_DETAILS_SHIFT_PX }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -OPPONENT_DETAILS_SHIFT_PX }}
        transition={OPPONENT_DETAILS_TRANSITION}
        className="page-band mt-auto"
      >
        <div
          className={cn(
            'h-[20cqw] w-[10.8cqw] shrink-0 -rotate-2',
            status === 'locked' && 'brightness-75 grayscale-[0.6]',
          )}
        >
          {leader && (
            <GameCard def={leader} size="fill" lift={false} label={cardText(leader).name} />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[0.9cqw]">
          <p className="text-[1cqw] tracking-[0.4em] text-tan uppercase">
            {translate('campaign.chapter', { number: CHALLENGE_NUMERALS[index] ?? index + 1 })}
          </p>
          <h2 className="flex items-center gap-[0.8cqw] text-[3cqw] leading-none font-medium text-gold-light [text-shadow:0_0.15cqw_0.4cqw_#000]">
            <FactionShield faction={opponent.deck.faction} className="size-[3cqw]" />
            {name}
          </h2>
          <p className="border-l-[0.15cqw] border-frame pl-[1cqw] text-[1.35cqw] text-parchment-dark italic">
            {opponentText(opponent.id, 'intro')}
          </p>
          <dl className="flex gap-[3cqw] text-[1cqw]">
            <div className="flex flex-col gap-[0.3cqw]">
              <dt className="tracking-[0.25em] text-tan/80 uppercase">
                {translate('campaign.difficulty')}
              </dt>
              <dd className="flex items-center gap-[0.6cqw] text-[1.1cqw] text-parchment">
                <DifficultySkulls difficulty={opponent.difficulty} />
                {translate(`difficulty.${opponent.difficulty}`)}
              </dd>
            </div>
            <div className="flex flex-col gap-[0.3cqw]">
              <dt className="tracking-[0.25em] text-tan/80 uppercase">
                {translate('campaign.rules')}
              </dt>
              <dd className="flex flex-wrap gap-[0.5cqw] text-[1.1cqw] text-parchment">
                {!rules.length && translate('campaign.normalRules')}
                {rules.map((rule) => (
                  <span key={rule.name} title={rule.description} className="campaign-rule">
                    {rule.name}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
          <div className="mt-[0.4cqw] flex items-center gap-[1.4cqw]">
            {status === 'locked' ? (
              <p className="flex items-center gap-[0.5cqw] text-[1.1cqw] text-tan/80">
                <Lock aria-hidden className="size-[1.2cqw]" />
                {translate('campaign.locked')}
              </p>
            ) : (
              <Button
                className="px-[3cqw] text-[1.5cqw]"
                onClick={() => void navigate(campaignDeckPath(opponent.id))}
              >
                {translate(status === 'beaten' ? 'campaign.rematch' : 'campaign.challenge')}
              </Button>
            )}
            {status === 'beaten' && (
              <span className="flex items-center gap-[0.3cqw] text-[1.1cqw] text-lime-300">
                <Check aria-hidden className="size-[1.2cqw]" />
                {translate('campaign.beaten')}
              </span>
            )}
          </div>
        </div>
        <OpponentReward opponent={opponent} status={status} />
      </m.section>
    </AnimatePresence>
  );
};
