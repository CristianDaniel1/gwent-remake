import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { HeaderAction } from './HeaderAction';

interface BackButtonProps {
  onClick: () => void;
  label?: string;
}

export const BackButton = ({ onClick, label }: BackButtonProps) => {
  const { t: translate } = useTranslation();
  return (
    <HeaderAction
      icon={ArrowLeft}
      label={label ?? translate('menu.backToMenu')}
      onClick={onClick}
    />
  );
};
