import type { DeckList, Faction } from '@gwent/engine';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { FactionPickerModal } from './FactionPickerModal';
import { FactionSwitcher } from './FactionSwitcher';

interface FactionHeaderProps {
  deck: DeckList;
  onFaction: (faction: Faction) => void;
}

export const FactionHeader = ({ deck, onFaction }: FactionHeaderProps) => {
  const factionText = useFactionText();
  const [picking, setPicking] = useState(false);

  return (
    <header className="flex flex-col items-center gap-[0.5cqw] text-center">
      <FactionSwitcher
        faction={deck.faction}
        onFaction={onFaction}
        onPick={() => setPicking(true)}
      />
      <p className="text-body-lg upright:text-small">{factionText(deck.faction, 'description')}</p>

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
      </AnimatePresence>
    </header>
  );
};
