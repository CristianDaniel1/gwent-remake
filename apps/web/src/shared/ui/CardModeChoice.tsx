import { CARD_MODES, type CardMode } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { ChoiceGroup } from './ChoiceGroup';

interface CardModeChoiceProps {
  value: CardMode;
  hasAccount: boolean;
  onChange: (mode: CardMode) => void;
}

export const CardModeChoice = ({ value, hasAccount, onChange }: CardModeChoiceProps) => {
  const { t: translate } = useTranslation();
  const needsAccount = value === 'collection' && !hasAccount;

  return (
    <ChoiceGroup
      title={translate('cardMode.title')}
      options={CARD_MODES}
      value={value}
      renderOption={(mode) => translate(`cardMode.${mode}`)}
      onChange={onChange}
      hint={translate(needsAccount ? 'cardMode.needAccount' : `cardMode.hint.${value}`)}
    />
  );
};
