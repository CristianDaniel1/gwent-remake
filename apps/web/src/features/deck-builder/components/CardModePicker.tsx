import { useSettingsStore } from '@/features/settings';
import { CardModeChoice } from '@/shared/ui/CardModeChoice';
import { useCardPool } from '../hooks/useCardPool';

export const CardModePicker = () => {
  const update = useSettingsStore((store) => store.update);
  const { cardMode, hasAccount } = useCardPool();
  return (
    <CardModeChoice
      value={cardMode}
      hasAccount={hasAccount}
      onChange={(mode) => update({ cardMode: mode })}
    />
  );
};
