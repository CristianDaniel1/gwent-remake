import { useTranslation } from 'react-i18next';

/**
 * Builds a function that translates an achievement's name or description.
 *
 * @returns The achievement translator.
 */
export const useAchievementText = () => {
  const { t: translate } = useTranslation();
  return (id: string, part: 'name' | 'description' = 'name') =>
    translate(`achievements.items.${id}.${part}` as never) as unknown as string;
};
