import type { CardInstanceId, GameState, PlayerId } from '@gwent/engine';
import { useTranslation } from 'react-i18next';
import { sfx } from '@/shared/audio/audio-manager';
import { useUpright } from '@/shared/hooks/useUpright';
import { assets } from '@/shared/lib/assets';
import { box } from '../lib/layout';
import { useBoardLayout } from '../hooks/useBoardLayout';
import { useUiStore } from '../store/ui.store';
import { BoardCard } from './BoardCard';
import { CardStrip } from './CardStrip';

interface HandProps {
  state: GameState;
  player: PlayerId;
  playable: ReadonlySet<CardInstanceId>;
}

export const Hand = ({ state, player, playable }: HandProps) => {
  const { areas } = useBoardLayout();
  const { t: translate } = useTranslation();
  const upright = useUpright();
  const selected = useUiStore((store) => store.selected);
  const focusIndex = useUiStore((store) => store.focusIndex);
  const toggleSelected = useUiStore((store) => store.toggleSelected);
  const hand = state.players[player].hand;
  const faction = state.players[player].faction;
  const known = hand.filter((id) => state.cards[id]);

  return (
    <section
      style={box(areas.hand)}
      aria-label={translate('match.cardsInHand', { count: hand.length })}
      className="hand-cards z-10"
    >
      <CardStrip
        items={hand}
        getKey={(id) => id}
        renderItem={(id) =>
          !state.cards[id] ? (
            <div
              aria-hidden
              className="aspect-[7/10] h-(--card-h) shrink-0 bg-cover bg-center shadow-[0_0_0.4cqw_rgba(0,0,0,0.6)]"
              style={{ backgroundImage: `url(${assets.icon(`deck_back_${faction}`)})` }}
            />
          ) : (
            <BoardCard
              state={state}
              id={id}
              selected={selected === id}
              focused={!selected && focusIndex !== null && hand[focusIndex] === id}
              hoverSound
              lift
              details={{
                title: translate('match.cardsInHand', { count: hand.length }),
                cardIds: known,
              }}
              detailsOnClick={upright && !playable.has(id)}
              {...(playable.has(id)
                ? {
                    onClick: () => {
                      if (selected !== id) sfx.play('open');
                      toggleSelected(id);
                    },
                  }
                : {})}
            />
          )
        }
      />
    </section>
  );
};
