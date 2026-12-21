import { Swords } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { LobbyCard } from '@/shared/ui/LobbyCard';
import { WaitingStatus } from '@/shared/ui/WaitingStatus';

interface SearchingPanelProps {
  onCancel: () => void;
}

export const SearchingPanel = ({ onCancel }: SearchingPanelProps) => {
  const { t: translate } = useTranslation();
  return (
    <div className="w-[34cqw] max-w-full">
      <LobbyCard
        icon={Swords}
        title={translate('online.quickMatch')}
        hint={translate('online.searchingHint')}
      >
        <WaitingStatus text={translate('online.searching')} />
        <Button onClick={onCancel}>{translate('online.cancel')}</Button>
      </LobbyCard>
    </div>
  );
};
