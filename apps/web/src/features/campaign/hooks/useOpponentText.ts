import { useTranslation } from 'react-i18next';
import { translateKey } from '@/shared/i18n/translate-key';

/** Texts of a campaign opponent. */
type OpponentTextPart = 'name' | 'intro' | 'playerWins' | 'playerLoses';

/**
 * Builds a function that translates the texts of a campaign opponent.
 *
 * @returns The translator: opponent id and part in, text out.
 */
export const useOpponentText = () => {
  const { t: translate } = useTranslation();
  return (id: string, part: OpponentTextPart) =>
    translateKey(translate, `campaign.opponents.${id}.${part}`);
};
