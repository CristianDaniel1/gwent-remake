import type { DeckList } from '@gwent/engine';
import { Download, Share2, Upload } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileButton } from '@/shared/ui/FileButton';
import { IconButton } from '@/shared/ui/IconButton';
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
      <FileButton label={translate('deck.uploadDeck')} onText={onImport} className="icon-button">
        <Upload aria-hidden className="size-[55%]" />
      </FileButton>
      <IconButton icon={Download} label={downloadLabel} onClick={() => downloadDeck(deck)} />
      <IconButton icon={Share2} label={codeLabel} onClick={() => setSharing(true)} />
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
