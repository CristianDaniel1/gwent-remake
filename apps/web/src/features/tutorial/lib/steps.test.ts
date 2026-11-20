import { TUTORIAL_LESSONS, type TutorialStep } from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import { currentStepIndex, nextLessonId, sanitizeFinished } from './steps';

const STEPS: TutorialStep[] = [
  { id: 'intro' },
  { id: 'play', expect: { type: 'PLAY_CARD', card: 13 } },
  { id: 'explain' },
  { id: 'pass', expect: { type: 'PASS' } },
];

describe('currentStepIndex', () => {
  it.each([
    [0, 0, 0],
    [1, 0, 1],
    [1, 1, 2],
    [2, 1, 3],
    [2, 2, 4],
  ])('with %i explanations read and %i actions made is on step %i', (read, actions, step) => {
    expect(currentStepIndex(STEPS, read, actions)).toBe(step);
  });

  it('waits on an action step even when more explanations were read', () => {
    expect(currentStepIndex(STEPS, 2, 0)).toBe(1);
  });
});

describe('tutorial progress helpers', () => {
  const firstId = TUTORIAL_LESSONS[0]?.id ?? '';
  const secondId = TUTORIAL_LESSONS[1]?.id ?? '';
  const lastId = TUTORIAL_LESSONS.at(-1)?.id ?? '';

  it('keeps known finished lessons once each', () => {
    expect(sanitizeFinished({ finished: [firstId, firstId, 'nope'] })).toEqual([firstId]);
    expect(sanitizeFinished(null)).toEqual([]);
  });

  it('finds the next lesson', () => {
    expect(nextLessonId(firstId)).toBe(secondId);
    expect(nextLessonId(lastId)).toBeNull();
    expect(nextLessonId('nope')).toBeNull();
  });
});
