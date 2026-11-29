import { AI_DIFFICULTIES } from '@gwent/engine';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '@/features/settings';
import { cn } from '@/shared/lib/cn';
import { DifficultySkulls } from '@/shared/ui/DifficultySkulls';

export const DifficultyPicker = () => {
  const { t: translate } = useTranslation();
  const titleId = useId();
  const difficulty = useSettingsStore((store) => store.botDifficulty);
  const update = useSettingsStore((store) => store.update);

  return (
    <div className="option-group">
      <h3 id={titleId} className="option-title">
        {translate('difficulty.title')}
      </h3>
      <div role="radiogroup" aria-labelledby={titleId} className="option-choices">
        {AI_DIFFICULTIES.map((level) => (
          <button
            key={level}
            type="button"
            role="radio"
            aria-checked={difficulty === level}
            onClick={() => update({ botDifficulty: level })}
            className={cn('option-choice', difficulty === level && 'option-choice-active')}
          >
            <DifficultySkulls difficulty={level} />
            {translate(`difficulty.${level}`)}
          </button>
        ))}
      </div>
      <p className="option-hint">{translate(`difficulty.hint.${difficulty}`)}</p>
    </div>
  );
};
