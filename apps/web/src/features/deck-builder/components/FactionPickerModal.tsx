import { FACTIONS, type Faction } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { CAROUSEL_DETAILS } from '@/shared/constants/carousel';
import { DETAILS_BOX } from '@/shared/constants/styles';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { assets } from '@/shared/lib/assets';
import { cn } from '@/shared/lib/cn';
import { Carousel } from '@/shared/ui/carousel/Carousel';
import { FACTION_BACK_ASPECT } from '../constants/factions';

interface FactionPickerModalProps {
  current: Faction;
  onPick: (faction: Faction) => void;
  onClose: () => void;
}

export const FactionPickerModal = ({ current, onPick, onClose }: FactionPickerModalProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const items = FACTIONS.map((faction) => ({
    key: faction,
    label: factionText(faction),
    marked: faction === current,
    content: (
      <span
        aria-hidden
        className="block size-full rounded-[1.5cqw] bg-cover bg-center"
        style={{ backgroundImage: `url(${assets.cardLg(`faction_${faction}`)})` }}
      />
    ),
  }));

  return (
    <Carousel
      title={translate('deckBuilder.chooseFaction')}
      items={items}
      aspect={FACTION_BACK_ASPECT}
      startIndex={FACTIONS.indexOf(current)}
      selectLabel={translate('match.pick')}
      onSelect={(index) => {
        const faction = FACTIONS[index];
        if (faction) onPick(faction);
      }}
      details={(index) => {
        const faction = FACTIONS[index];
        return (
          faction && (
            <div aria-live="polite" className={cn(DETAILS_BOX, CAROUSEL_DETAILS, 'px-[1cqw]')}>
              <strong className="block text-[1cqw] text-gold-light">{factionText(faction)}</strong>
              <p className="text-[0.88cqw] leading-snug">{factionText(faction, 'description')}</p>
            </div>
          )
        );
      }}
      previousLabel={translate('deckBuilder.previousFaction')}
      nextLabel={translate('deckBuilder.nextFaction')}
      onClose={onClose}
    />
  );
};
