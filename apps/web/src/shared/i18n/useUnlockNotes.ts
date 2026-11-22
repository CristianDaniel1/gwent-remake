import { findAchievement, findCardDef } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { useAchievementText } from './useAchievementText';
import { useCardText } from './useCardText';

/**
 * Builds a function that describes the achievements a match unlocked, with the leader each gives.
 *
 * @returns The function: achievement ids in, one sentence per achievement out.
 */
export const useUnlockNotes = () => {
  const { t: translate } = useTranslation();
  const achievementText = useAchievementText();
  const cardText = useCardText();
  return (ids: readonly string[]) =>
    ids.map((id) => {
      const name = achievementText(id);
      const leader = findCardDef(findAchievement(id)?.reward ?? -1);
      if (!leader) return translate('achievements.unlocked', { name });
      return translate('achievements.unlockedLeader', { name, card: cardText(leader).name });
    });
};
