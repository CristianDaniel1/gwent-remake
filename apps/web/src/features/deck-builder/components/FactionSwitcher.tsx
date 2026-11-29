import { FACTIONS, type Faction } from '@gwent/engine';
import { LayoutGrid } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { sfx } from '@/shared/audio/audio-manager';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { cn } from '@/shared/lib/cn';
import { FactionShield } from '@/shared/ui/FactionShield';
import { stepFaction } from '../lib/factions';
import { FactionStepButton } from './FactionStepButton';

interface FactionSwitcherProps {
  faction: Faction;
  onFaction: (faction: Faction) => void;
  onPick: () => void;
}

export const FactionSwitcher = ({ faction, onFaction, onPick }: FactionSwitcherProps) => {
  const { t: translate } = useTranslation('game');
  const factionText = useFactionText();
  const previous = stepFaction(faction, -1);
  const next = stepFaction(faction, 1);

  const change = (target: Faction) => {
    sfx.play('ui_card');
    onFaction(target);
  };

  return (
    <div className="flex flex-col items-center gap-[0.5cqw] pt-[1.3cqw]">
      <div className="grid w-[64cqw] grid-cols-[1fr_auto_1fr] items-center gap-[5.5cqw]">
        <FactionStepButton
          direction="previous"
          name={factionText(previous)}
          label={translate('deck.previousFaction', { faction: factionText(previous) })}
          onClick={() => change(previous)}
        />
        <div className="relative">
          <FactionShield
            faction={faction}
            className="absolute top-1/2 right-full mr-[0.8cqw] size-[3cqw] -translate-y-1/2"
          />
          <span className="absolute bottom-full left-1/2 mb-[0.35cqw] -translate-x-1/2 text-[0.95cqw] leading-none text-[#a8a29a]">
            {translate('deck.faction')}
          </span>
          <h1 className="text-[2.1cqw] leading-none whitespace-nowrap text-[#d6b77a]">
            {factionText(faction)}
          </h1>
        </div>
        <FactionStepButton
          direction="next"
          name={factionText(next)}
          label={translate('deck.nextFaction', { faction: factionText(next) })}
          onClick={() => change(next)}
        />
      </div>
      <button
        type="button"
        title={translate('deck.changeFaction')}
        onClick={onPick}
        className="group flex cursor-pointer items-center gap-[0.45cqw] px-[0.4cqw] py-[0.2cqw]"
      >
        {FACTIONS.map((dot) => (
          <span
            key={dot}
            aria-hidden
            className={cn(
              'size-[0.45cqw] rotate-45',
              dot === faction ? 'bg-[#d6b77a]' : 'bg-[#4a4238]',
            )}
          />
        ))}
        <LayoutGrid
          aria-hidden
          className="ml-[0.3cqw] size-[0.9cqw] text-[#a8a29a] group-hover:text-gold"
        />
        <span className="sr-only">{translate('deck.changeFaction')}</span>
      </button>
    </div>
  );
};
