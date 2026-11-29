import type { DeckList } from '@gwent/engine';
import { Download, Share2, Upload } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileButton } from '@/shared/ui/FileButton';
import { downloadDeck } from '../lib/deck-file';
import { DeckCodeModal } from './DeckCodeModal';

interface DeckActionsProps {
  deck: DeckList;
  onImport: (text: string) => void;
  onLoadCode: (deck: DeckList) => void;
}

export const DeckActions = ({ deck, onImport, onLoadCode }: DeckActionsProps) => {
  const { t: translate } = useTranslation('game');
  const { t: translateCommon } = useTranslation();
  const [sharing, setSharing] = useState(false);
  const downloadLabel = translate('deck.downloadDeck');
  const codeLabel = translateCommon('deckBuilder.codeButton');

  return (
    <div className="flex gap-[0.5cqw]">
      <FileButton label={translate('deck.uploadDeck')} onText={onImport} className="deck-action">
        <Upload aria-hidden className="size-[1.1cqw]" />
      </FileButton>
      <button
        type="button"
        aria-label={downloadLabel}
        title={downloadLabel}
        className="deck-action"
        onClick={() => downloadDeck(deck)}
      >
        <Download aria-hidden className="size-[1.1cqw]" />
      </button>
      <button
        type="button"
        aria-label={codeLabel}
        title={codeLabel}
        className="deck-action"
        onClick={() => setSharing(true)}
      >
        <Share2 aria-hidden className="size-[1.1cqw]" />
      </button>
      <AnimatePresence>
        {sharing && (
          <DeckCodeModal
            deck={deck}
            onLoad={(loaded) => {
              onLoadCode(loaded);
              setSharing(false);
            }}
            onClose={() => setSharing(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
