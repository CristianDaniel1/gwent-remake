import { createGame, PREMADE_DECKS, type CardInstanceId, type DeckList } from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import { previewedCard, showsHoveredCard } from './board';

const { state } = createGame({
  seed: 1,
  decks: { p1: PREMADE_DECKS[0] as DeckList, p2: PREMADE_DECKS[2] as DeckList },
});
const [hovered, selected] = state.players.p1.hand as [CardInstanceId, CardInstanceId];

describe('showsHoveredCard', () => {
  it("turns hover previews off during the opponent's turn", () => {
    expect(showsHoveredCard(false, 'p2', 'p2')).toBe(false);
    expect(showsHoveredCard(false, 'p1', 'p2')).toBe(true);
    expect(showsHoveredCard(false, null, 'p2')).toBe(true);
  });

  it('keeps hover previews in replays and spectated matches', () => {
    expect(showsHoveredCard(true, 'p2', 'p2')).toBe(true);
  });
});

describe('previewedCard', () => {
  it('prefers the hovered card over the selected one', () => {
    expect(previewedCard(state, hovered, selected, true)).toBe(hovered);
  });

  it('shows the selected card when hover previews are off', () => {
    expect(previewedCard(state, hovered, selected, false)).toBe(selected);
    expect(previewedCard(state, hovered, null, false)).toBeNull();
  });

  it('ignores a hovered card that no longer exists', () => {
    expect(previewedCard(state, 'missing' as CardInstanceId, selected, true)).toBe(selected);
  });
});
