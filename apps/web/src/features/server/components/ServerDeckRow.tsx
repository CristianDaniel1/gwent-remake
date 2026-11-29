import type { DeckRecord } from '@gwent/shared';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { Button } from '@/shared/ui/Button';
import { FactionShield } from '@/shared/ui/FactionShield';

interface ServerDeckRowProps {
  record: DeckRecord;
  busy: boolean;
  onLoad: () => void;
  onRemove: () => void;
}

export const ServerDeckRow = ({ record, busy, onLoad, onRemove }: ServerDeckRowProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <li className="flex items-center gap-[0.8cqw] rounded-[0.25cqw] border border-danger/40 bg-danger/10 px-[0.8cqw] py-[0.4cqw]">
        <span className="flex-1 text-danger-light">
          {translate('server.removeConfirm', { name: record.name })}
        </span>
        <Button onClick={() => setConfirming(false)}>{translate('match.cancel')}</Button>
        <Button variant="danger" disabled={busy} onClick={onRemove}>
          {translate('server.remove')}
        </Button>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-[0.6cqw] rounded-[0.25cqw] border border-white/8 bg-white/4 px-[0.8cqw] py-[0.4cqw]">
      <FactionShield faction={record.deck.faction} className="size-[1.6cqw]" />
      <span className="flex-1">
        {record.name}
        <span className="ml-[0.5cqw] text-small text-tan">{factionText(record.deck.faction)}</span>
      </span>
      <Button onClick={onLoad}>{translate('server.load')}</Button>
      <button
        type="button"
        aria-label={`${translate('server.remove')}: ${record.name}`}
        title={translate('server.remove')}
        onClick={() => setConfirming(true)}
        className="cursor-pointer p-[0.3cqw] text-tan hover:text-danger-light"
      >
        <Trash2 aria-hidden className="size-[1.2cqw]" />
      </button>
    </li>
  );
};
