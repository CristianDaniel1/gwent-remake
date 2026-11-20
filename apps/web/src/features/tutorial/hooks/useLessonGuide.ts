import { matchesPattern, type GameState, type TutorialStep } from '@gwent/engine';
import { useEffect } from 'react';
import { useGameStore, useUiStore } from '@/features/game';

const blockEverything = () => false;

/**
 * Lets the player make only the action the current step waits for and points at its card.
 *
 * @param step - Current step; none once the lesson is over.
 * @param state - State of the match on the board.
 */
export const useLessonGuide = (step?: TutorialStep, state?: GameState) => {
  const setActionFilter = useGameStore((store) => store.setActionFilter);
  const setFocusIndex = useUiStore((store) => store.setFocusIndex);
  const hover = useUiStore((store) => store.hover);
  const pattern = step?.expect;

  useEffect(() => {
    if (!step) return;
    setActionFilter(
      pattern ? (action, current) => matchesPattern(current, action, pattern) : blockEverything,
    );
    return () => setActionFilter(null);
  }, [step, pattern, setActionFilter]);

  const hand = state?.players.p1.hand ?? [];
  const cardIndex =
    pattern?.card === undefined
      ? -1
      : hand.findIndex((id) => state?.cards[id]?.defId === pattern.card);
  const cardId = hand[cardIndex];

  useEffect(() => {
    if (cardId === undefined) return;
    setFocusIndex(cardIndex);
    hover(cardId);
  }, [cardIndex, cardId, setFocusIndex, hover]);
};
