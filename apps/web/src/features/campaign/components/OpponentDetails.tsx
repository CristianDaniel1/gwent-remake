import { CAMPAIGN_OPPONENTS, findCardDef, type CampaignOpponent } from '@gwent/engine';
import { Check, Lock } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { mutatorText } from '@/shared/i18n/mutator-text';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { useCardText } from '@/shared/i18n/useCardText';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { FactionShield } from '@/shared/ui/FactionShield';
import { GameCard } from '@/shared/ui/GameCard';
import { ROUTES } from '@/shared/constants/routes';
import { OPPONENT_DETAILS_SHIFT_PX, OPPONENT_DETAILS_TRANSITION } from '../constants/campaign';
import { CHALLENGE_NUMERALS } from '../data/campaign';
import { useOpponentText } from '../hooks/useOpponentText';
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
  const factionText = useFactionText();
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
        className="page-band"
      >
        <div
          className={cn(
            'h-[20.8cqw] w-[11cqw] shrink-0 -rotate-2 upright:hidden',
            status === 'locked' && 'brightness-75 grayscale-[0.6]',
          )}
        >
          {leader && <GameCard def={leader} size="fill" label={cardText(leader).name} />}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[0.9cqw] upright:w-full">
          <p className="eyebrow">
            {translate('campaign.chapter', { number: CHALLENGE_NUMERALS[index] ?? index + 1 })}
          </p>
          <h2 className="flex items-center gap-[0.8cqw] text-[2.4cqw] leading-none font-medium text-gold-light [text-shadow:0_0.15cqw_0.4cqw_#000] upright:text-[1.8cqw]">
            <FactionShield faction={opponent.deck.faction} className="size-[2.6cqw]" />
            {name}
          </h2>
          <p className="border-l-[0.15cqw] border-frame pl-[1cqw] text-lead text-parchment-dark italic upright:text-body">
            {opponentText(opponent.id, 'intro')}
          </p>
          <dl className="flex gap-[3cqw] text-body upright:flex-wrap upright:gap-[1.4cqw]">
            <div className="flex flex-col gap-[0.3cqw]">
              <dt className="eyebrow">{translate('campaign.deck')}</dt>
              <dd className="text-body-lg text-parchment">{factionText(opponent.deck.faction)}</dd>
            </div>
            <div className="flex flex-col gap-[0.3cqw]">
              <dt className="eyebrow">{translate('campaign.difficulty')}</dt>
              <dd className="flex items-center gap-[0.6cqw] text-body-lg text-parchment">
                <DifficultySkulls difficulty={opponent.difficulty} />
                {translate(`difficulty.${opponent.difficulty}`)}
              </dd>
            </div>
            <div className="flex flex-col gap-[0.3cqw]">
              <dt className="eyebrow">{translate('campaign.rules')}</dt>
              <dd className="flex flex-wrap gap-[0.5cqw] text-body-lg text-parchment">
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
              <p className="flex items-center gap-[0.5cqw] text-body-lg text-tan/80">
                <Lock aria-hidden className="size-[1.2cqw]" />
                {translate('campaign.locked')}
              </p>
            ) : (
              <Button
                variant="primary"
                className="px-[3cqw] text-[1.5cqw]"
                onClick={() => void navigate(ROUTES.campaignDeckBuilder(opponent.id))}
              >
                {translate(status === 'beaten' ? 'campaign.rematch' : 'campaign.challenge')}
              </Button>
            )}
            {status === 'beaten' && (
              <span className="flex items-center gap-[0.3cqw] text-body-lg text-success">
                <Check aria-hidden className="size-[1.2cqw]" />
                {translate('campaign.beaten')}
              </span>
            )}
          </div>
        </div>
        <span aria-hidden className="band-divider" />
        <OpponentReward opponent={opponent} status={status} />
      </m.section>
    </AnimatePresence>
  );
};
