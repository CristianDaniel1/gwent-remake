import type { AiDifficulty } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { mutatorText } from '@/shared/i18n/mutator-text';
import { DifficultySkulls } from '@/shared/ui/DifficultySkulls';

interface MatchRulesProps {
  mutators: readonly string[];
  difficulty: AiDifficulty;
}

export const MatchRules = ({ mutators, difficulty }: MatchRulesProps) => {
  const { t: translate } = useTranslation();
  const rules = mutators.map((id) => mutatorText(translate, id));

  return (
    <div className="flex w-[18cqw] flex-col items-center gap-[0.8cqw] text-center">
      <span aria-hidden className="daily-versus">
        {translate('daily.versus')}
      </span>
      <div className="flex flex-col items-center gap-[0.3cqw]">
        <p className="text-[0.9cqw] tracking-[0.3em] text-tan/80 uppercase">
          {translate('daily.rulesTitle')}
        </p>
        {!rules.length && (
          <p className="text-[1.1cqw] text-parchment">{translate('daily.normalRules')}</p>
        )}
        {rules.map((rule) => (
          <div key={rule.name} className="flex flex-col items-center gap-[0.2cqw]">
            <p className="text-[1.2cqw] text-gold-light">{rule.name}</p>
            <p className="text-[0.9cqw] leading-snug text-parchment-dark">{rule.description}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center gap-[0.3cqw]">
        <p className="text-[0.9cqw] tracking-[0.3em] text-tan/80 uppercase">
          {translate('daily.computer')}
        </p>
        <p className="flex items-center gap-[0.5cqw] text-[1.1cqw] text-parchment">
          <DifficultySkulls difficulty={difficulty} />
          {translate(`difficulty.${difficulty}`)}
        </p>
      </div>
    </div>
  );
};
