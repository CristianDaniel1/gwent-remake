import { CloudOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { IS_DEMO } from '@/shared/config/env';
import { Button } from '@/shared/ui/Button';
import { LobbyCard } from '@/shared/ui/LobbyCard';

interface ServerOfflineProps {
  message: string;
}

export const ServerOffline = ({ message }: ServerOfflineProps) => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  if (!IS_DEMO) return <p className="max-w-[40cqw] text-center upright:max-w-full">{message}</p>;
  return (
    <div className="w-[34cqw] max-w-full">
      <LobbyCard
        icon={CloudOff}
        title={translate('demo.unavailableTitle')}
        hint={translate('demo.unavailableHint')}
      >
        <Button variant="primary" onClick={() => void navigate(ROUTES.deckBuilder)}>
          {translate('menu.playVsBot')}
        </Button>
      </LobbyCard>
    </div>
  );
};
