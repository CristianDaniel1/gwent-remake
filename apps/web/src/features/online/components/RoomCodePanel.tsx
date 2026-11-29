import type { CardMode } from '@gwent/shared';
import { Check, Copy, DoorOpen } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { reportError } from '@/shared/lib/report-error';
import { Button } from '@/shared/ui/Button';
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
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch (error) {
      reportError('room code: copy', error);
    }
  };

  return (
    <div className="w-[40cqw]">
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
        <button type="button" onClick={() => void copyCode()} className="lobby-link text-[1.05cqw]">
          {copied ? (
            <Check aria-hidden className="size-[1.1cqw]" />
          ) : (
            <Copy aria-hidden className="size-[1.1cqw]" />
          )}
          {copied ? translate('online.copied') : translate('online.copy')}
        </button>
        <RoomRules mutators={mutators} cardMode={cardMode} className="text-[0.95cqw]" />
        <WaitingStatus text={translate('online.waiting')} />
        <Button onClick={onCancel}>{translate('online.cancel')}</Button>
      </LobbyCard>
    </div>
  );
};
