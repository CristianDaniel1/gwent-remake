import type { DeckList, Faction } from '@gwent/engine';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { FileButton } from '@/shared/ui/FileButton';
import { downloadDeck } from '../lib/deck-file';
import { DeckCodeModal } from './DeckCodeModal';
import { FactionPickerModal } from './FactionPickerModal';
import { FactionSwitcher } from './FactionSwitcher';
import { HEADER_LINK } from '../constants/styles';

interface FactionHeaderProps {
  deck: DeckList;
  onFaction: (faction: Faction) => void;
  onImport: (text: string) => void;
  onLoadCode: (deck: DeckList) => void;
}

export const FactionHeader = ({ deck, onFaction, onImport, onLoadCode }: FactionHeaderProps) => {
  const { t: translate } = useTranslation('game');
  const { t: translateCommon } = useTranslation();
  const factionText = useFactionText();
  const [picking, setPicking] = useState(false);
  const [sharing, setSharing] = useState(false);

  return (
    <header className="flex flex-col items-center gap-[0.5cqw] text-center">
      <FactionSwitcher faction={deck.faction} onFaction={onFaction} />
      <p className="text-[1.1cqw]">{factionText(deck.faction, 'description')}</p>
      <div className="flex gap-[2cqw]">
        <FileButton
          label={translate('deck.uploadDeck')}
          onText={onImport}
          className={HEADER_LINK}
        />
        <button type="button" className={HEADER_LINK} onClick={() => setPicking(true)}>
          {translate('deck.changeFaction')}
        </button>
        <button type="button" className={HEADER_LINK} onClick={() => downloadDeck(deck)}>
          {translate('deck.downloadDeck')}
        </button>
        <button type="button" className={HEADER_LINK} onClick={() => setSharing(true)}>
          {translateCommon('deckBuilder.codeButton')}
        </button>
      </div>

      <AnimatePresence>
        {picking && (
          <FactionPickerModal
            current={deck.faction}
            onPick={(faction) => {
              onFaction(faction);
              setPicking(false);
            }}
            onClose={() => setPicking(false)}
          />
        )}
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
    </header>
  );
};
