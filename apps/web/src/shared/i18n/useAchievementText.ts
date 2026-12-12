import { useTranslation } from 'react-i18next';
import { translateKey } from './translate-key';

/**
 * Builds a function that translates an achievement's name or description.
 *
 * @returns The achievement translator.
 */
export const useAchievementText = () => {
  const { t: translate } = useTranslation();
  return (id: string, part: 'name' | 'description' = 'name') =>
    translateKey(translate, `achievements.items.${id}.${part}`);
};
