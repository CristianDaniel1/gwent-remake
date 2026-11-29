import { useTranslation } from 'react-i18next';
import { WaitingStatus } from './WaitingStatus';

interface LoadingStateProps {
  text?: string;
}

export const LoadingState = ({ text }: LoadingStateProps) => {
  const { t: translate } = useTranslation();
  return (
    <div className="flex flex-1 items-center justify-center py-[1cqw]">
      <WaitingStatus text={text ?? translate('loading')} />
    </div>
  );
};
