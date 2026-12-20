import {
  allCardDefs,
  createGame,
  getCardDef,
  PREMADE_DECKS,
  type CardInstance,
  type CardInstanceId,
  type DeckList,
  type GameState,
} from '@gwent/engine';
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { assets } from '@/shared/lib/assets';
import { preloadImages } from '@/shared/lib/preload-images';
import { useMatchImagePreload } from './useMatchImagePreload';

vi.mock('@/shared/lib/preload-images', () => ({ preloadImages: vi.fn() }));

const { state } = createGame({
  seed: 1,
  decks: { p1: PREMADE_DECKS[0] as DeckList, p2: PREMADE_DECKS[2] as DeckList },
});

const withRevealedCard = (source: GameState): GameState => {
  const shown = new Set(Object.values(source.cards).map((card) => getCardDef(card.defId).image));
  const unseen = allCardDefs().find((def) => !shown.has(def.image));
  if (!unseen) throw new Error('every card is already in the match');
  const [first] = Object.values(source.cards) as [CardInstance];
  const id = 'revealed' as CardInstanceId;
  return { ...source, cards: { ...source.cards, [id]: { ...first, id, defId: unseen.id } } };
};

beforeEach(() => vi.mocked(preloadImages).mockClear());

describe('useMatchImagePreload', () => {
  it('preloads the small and large art of every card in the match', () => {
    renderHook(() => useMatchImagePreload(state));

    const [first] = Object.values(state.cards) as [CardInstance];
    const { image } = getCardDef(first.defId);
    expect(preloadImages).toHaveBeenCalledTimes(1);
    expect(preloadImages).toHaveBeenCalledWith(
      expect.arrayContaining([assets.cardSm(image), assets.cardLg(image), assets.icon('end_win')]),
    );
  });

  it('does not run again when a move keeps the same cards', () => {
    const { rerender } = renderHook((current: GameState) => useMatchImagePreload(current), {
      initialProps: state,
    });

    rerender({ ...state, round: state.round + 1 });

    expect(preloadImages).toHaveBeenCalledTimes(1);
  });

  it('runs again when a new card is revealed', () => {
    const { rerender } = renderHook((current: GameState) => useMatchImagePreload(current), {
      initialProps: state,
    });

    rerender(withRevealedCard(state));

    expect(preloadImages).toHaveBeenCalledTimes(2);
  });
});
