import type { CardMode } from '@gwent/shared';
import { DoorOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { CopyButton } from '@/shared/ui/CopyButton';
import { LobbyCard } from '@/shared/ui/LobbyCard';
import { WaitingStatus } from '@/shared/ui/WaitingStatus';
import { RoomRules } from './RoomRules';

interface RoomCodePanelProps {
  code: string;
  mutators: readonly string[];
  cardMode?: CardMode | undefined;
  onCancel: () => void;
}

export const RoomCodePanel = ({ code, mutators, cardMode, onCancel }: RoomCodePanelProps) => {
  const { t: translate } = useTranslation();

  return (
    <div className="w-[40cqw] max-w-full">
      <LobbyCard
        icon={DoorOpen}
        title={translate('online.roomCreated')}
        hint={translate('online.shareCode')}
      >
        <p
          role="img"
          aria-label={`${translate('online.codeLabel')}: ${code}`}
          className="flex gap-[0.6cqw]"
        >
          {[...code].map((letter, index) => (
            <span key={index} aria-hidden className="lobby-code-letter">
              {letter}
            </span>
          ))}
        </p>
        <CopyButton text={code} label={translate('online.copy')} className="text-body" />
        <RoomRules mutators={mutators} cardMode={cardMode} className="text-body" />
        <WaitingStatus text={translate('online.waiting')} />
        <Button onClick={onCancel}>{translate('online.cancel')}</Button>
      </LobbyCard>
    </div>
  );
};
