import { AI_DIFFICULTIES } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '@/features/settings';
import { ChoiceGroup } from '@/shared/ui/ChoiceGroup';
import { DifficultySkulls } from '@/shared/ui/DifficultySkulls';

export const DifficultyPicker = () => {
  const { t: translate } = useTranslation();
  const difficulty = useSettingsStore((store) => store.botDifficulty);
  const update = useSettingsStore((store) => store.update);

  return (
    <ChoiceGroup
      title={translate('difficulty.title')}
      options={AI_DIFFICULTIES}
      value={difficulty}
      renderOption={(level) => (
        <>
          <DifficultySkulls difficulty={level} />
          {translate(`difficulty.${level}`)}
        </>
      )}
      onChange={(level) => update({ botDifficulty: level })}
      hint={translate(`difficulty.hint.${difficulty}`)}
    />
  );
};
