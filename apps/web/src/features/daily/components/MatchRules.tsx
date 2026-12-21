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
    <dl className="flex items-start justify-center gap-[2.4cqw]">
      <div className="flex max-w-[24cqw] flex-col gap-[0.3cqw]">
        <dt className="eyebrow">{translate('daily.rulesTitle')}</dt>
        {!rules.length && (
          <dd className="text-body-lg text-parchment">{translate('daily.normalRules')}</dd>
        )}
        {rules.map((rule) => (
          <dd key={rule.name}>
            <p className="text-lead leading-tight text-gold-light">{rule.name}</p>
            <p className="text-small leading-snug text-parchment-dark">{rule.description}</p>
          </dd>
        ))}
      </div>
      <div className="flex flex-col gap-[0.3cqw]">
        <dt className="eyebrow">{translate('daily.computer')}</dt>
        <dd className="flex items-center gap-[0.5cqw] text-body-lg text-parchment">
          <DifficultySkulls difficulty={difficulty} />
          {translate(`difficulty.${difficulty}`)}
        </dd>
      </div>
    </dl>
  );
};
