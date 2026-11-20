import { describe, expect, it } from 'vitest';
import { applyAction } from '../core/apply-action';
import { getLegalActions } from '../core/legal-actions';
import { cardOf, scenario } from '../testing/scenario';
import { TUTORIAL_LESSONS, findLesson } from '../data/tutorial';
import type { GameState } from '../model/state';
import { puzzleOutcome } from '../puzzles/puzzle';
import { createLessonGame, matchesPattern, TutorialLessonSchema } from './tutorial';

describe('tutorial lessons', () => {
  it.each(TUTORIAL_LESSONS.map((lesson) => [lesson.id, lesson] as const))(
    '%s is won by following its steps, with exactly one legal action per step',
    (_, lesson) => {
      let state: GameState = createLessonGame(lesson);
      for (const step of lesson.steps) {
        if (!step.expect) continue;
        const pattern = step.expect;
        const allowed = getLegalActions(state, 'p1').filter((action) =>
          matchesPattern(state, action, pattern),
        );
        expect(allowed, `step ${step.id}`).toHaveLength(1);
        const [action] = allowed;
        if (!action) throw new Error(`no action for step ${step.id}`);
        const result = applyAction(state, action);
        if (!result.ok) throw new Error(result.error.code);
        state = result.state;
      }
      expect(puzzleOutcome(state)).toBe('solved');
    },
  );

  it('has unique lesson ids and unique step ids in each lesson', () => {
    const ids = TUTORIAL_LESSONS.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const lesson of TUTORIAL_LESSONS) {
      const steps = lesson.steps.map((step) => step.id);
      expect(new Set(steps).size).toBe(steps.length);
    }
  });

  it('finds a lesson by id', () => {
    expect(findLesson('basics')?.id).toBe('basics');
    expect(findLesson('nope')).toBeUndefined();
  });

  it('rejects a lesson without steps', () => {
    const lesson = { id: 'empty', scenario: { p1: { health: 1 }, p2: { health: 1 } }, steps: [] };
    expect(TutorialLessonSchema.safeParse(lesson).success).toBe(false);
  });
});

describe('matchesPattern', () => {
  const state = scenario({ p1: { hand: [5, 13] } });
  const horn = cardOf(state, 5);
  const vesemir = cardOf(state, 13);

  it('matches the card and the row', () => {
    const play = { type: 'PLAY_CARD', player: 'p1', cardId: horn, row: 'ranged' } as const;
    expect(matchesPattern(state, play, { type: 'PLAY_CARD', card: 5, row: 'ranged' })).toBe(true);
    expect(matchesPattern(state, play, { type: 'PLAY_CARD', card: 5, row: 'close' })).toBe(false);
    expect(matchesPattern(state, play, { type: 'PLAY_CARD', card: 5 })).toBe(true);
  });

  it('rejects another card or another kind of action', () => {
    const play = { type: 'PLAY_CARD', player: 'p1', cardId: vesemir } as const;
    expect(matchesPattern(state, play, { type: 'PLAY_CARD', card: 5 })).toBe(false);
    expect(matchesPattern(state, play, { type: 'PASS' })).toBe(false);
    expect(matchesPattern(state, { type: 'PASS', player: 'p1' }, { type: 'PASS' })).toBe(true);
  });
});
