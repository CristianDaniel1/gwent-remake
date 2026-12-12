import { leadersOf, type CardCounts, type Faction } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { CAROUSEL_DETAILS } from '@/shared/constants/carousel';
import { useCardText } from '@/shared/i18n/useCardText';
import { AbilityList } from '@/shared/ui/AbilityList';
import { Carousel } from '@/shared/ui/carousel/Carousel';
import { GameCard } from '@/shared/ui/GameCard';

interface LeaderPickerModalProps {
  faction: Faction;
  current: number;
  owned?: CardCounts | undefined;
  onPick: (leader: number) => void;
  onClose: () => void;
}

export const LeaderPickerModal = ({
  faction,
  current,
  owned,
  onPick,
  onClose,
}: LeaderPickerModalProps) => {
  const { t: translate } = useTranslation();
  const cardText = useCardText();
  const leaders = leadersOf(faction).filter((def) => !owned || owned.has(def.id));
  const items = leaders.map((def) => ({
    key: String(def.id),
    label: cardText(def).name,
    marked: def.id === current,
    content: (
      <GameCard
        def={def}
        size="fill"
        lift={false}
        label={cardText(def).name}
        className="rounded-[1.5cqw]"
      />
    ),
  }));
  const currentIndex = leaders.findIndex((def) => def.id === current);
  const startIndex = currentIndex < 0 ? 0 : currentIndex;

  return (
    <Carousel
      title={translate('deckBuilder.chooseLeader')}
      items={items}
      startIndex={startIndex}
      selectLabel={translate('match.pick')}
      onSelect={(index) => {
        const leader = leaders[index];
        if (leader) onPick(leader.id);
      }}
      details={(index) => {
        const leader = leaders[index];
        return leader && <AbilityList def={leader} className={CAROUSEL_DETAILS} />;
      }}
      previousLabel={translate('deckBuilder.previousLeader')}
      nextLabel={translate('deckBuilder.nextLeader')}
      onClose={onClose}
    />
  );
};
