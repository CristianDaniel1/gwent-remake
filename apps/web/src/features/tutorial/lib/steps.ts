import { TUTORIAL_LESSONS, type TutorialStep } from '@gwent/engine';

/**
 * Finds the step the player is on: explanation steps are passed with "next", the others with the
 * action they wait for.
 *
 * @param steps - Steps of the lesson.
 * @param acknowledged - Explanation steps the player went past.
 * @param actionsDone - Actions the player made.
 * @returns The index of the current step, or the number of steps when all are done.
 */
export const currentStepIndex = (
  steps: readonly TutorialStep[],
  acknowledged: number,
  actionsDone: number,
): number => {
  let explanationsLeft = acknowledged;
  let actionsLeft = actionsDone;
  for (const [index, step] of steps.entries()) {
    if (!step.expect && explanationsLeft > 0) explanationsLeft--;
    else if (step.expect && actionsLeft > 0) actionsLeft--;
    else return index;
  }
  return steps.length;
};

/**
 * Keeps only the saved ids of lessons that still exist, without repeats.
 *
 * @param persisted - Value read from storage.
 * @returns The finished lesson ids.
 */
export const sanitizeFinished = (persisted: unknown): string[] => {
  const saved = (persisted ?? {}) as { finished?: unknown };
  if (!Array.isArray(saved.finished)) return [];
  const known = new Set(TUTORIAL_LESSONS.map((lesson) => lesson.id));
  return [...new Set(saved.finished.filter((id): id is string => known.has(id as string)))];
};

/**
 * Finds the lesson after the given one.
 *
 * @param id - Current lesson id.
 * @returns The next lesson id, or null after the last one.
 */
export const nextLessonId = (id: string): string | null => {
  const index = TUTORIAL_LESSONS.findIndex((lesson) => lesson.id === id);
  return index < 0 ? null : (TUTORIAL_LESSONS[index + 1]?.id ?? null);
};
