// Tutorial: lessons played on a set position, step by step. A step may wait for one action.
import { z } from 'zod';
import { scenario } from '../core/scenario';
import type { GameAction } from '../model/actions';
import { COMBAT_ROWS } from '../model/card';
import type { GameState } from '../model/state';
import { FinalRoundScenarioSchema } from '../puzzles/puzzle';

/** The action a step waits for: its type and, for a card, which card and which row. */
export const ActionPatternSchema = z.object({
  type: z.enum(['PLAY_CARD', 'PASS', 'ACTIVATE_LEADER']),
  /** CardDefId of the card to play. */
  card: z.number().int().nonnegative().optional(),
  row: z.enum(COMBAT_ROWS).optional(),
});
export type ActionPattern = z.infer<typeof ActionPatternSchema>;

export const TutorialStepSchema = z.object({
  /** Translation key of the step text, inside its lesson. */
  id: z.string().regex(/^[a-z0-9-]+$/),
  /** Action the player must make to go on; a step without one only explains. */
  expect: ActionPatternSchema.optional(),
});
export type TutorialStep = z.infer<typeof TutorialStepSchema>;

export const TutorialLessonSchema = z.object({
  /** Stable id (also the translation key of the lesson texts). */
  id: z.string().regex(/^[a-z0-9-]+$/),
  scenario: FinalRoundScenarioSchema,
  steps: z.array(TutorialStepSchema).min(1),
});
export type TutorialLesson = z.infer<typeof TutorialLessonSchema>;

/** Builds the starting position of a lesson. */
export function createLessonGame(lesson: TutorialLesson): GameState {
  return scenario(lesson.scenario);
}

/** Tells whether an action is the one a step waits for. */
export function matchesPattern(
  state: GameState,
  action: GameAction,
  pattern: ActionPattern,
): boolean {
  if (action.type !== pattern.type) return false;
  if (action.type !== 'PLAY_CARD') return true;
  if (pattern.card !== undefined && state.cards[action.cardId]?.defId !== pattern.card) {
    return false;
  }
  return pattern.row === undefined || action.row === pattern.row;
}
