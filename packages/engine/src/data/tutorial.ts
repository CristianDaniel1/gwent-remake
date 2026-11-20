import { z } from 'zod';
import { TutorialLessonSchema, type TutorialLesson } from '../tutorial/tutorial';
import rawLessons from './tutorial.json';

/** Every tutorial lesson, in order. */
export const TUTORIAL_LESSONS: readonly TutorialLesson[] = z
  .array(TutorialLessonSchema)
  .parse(rawLessons);

/** Finds a tutorial lesson by id. */
export function findLesson(id: string): TutorialLesson | undefined {
  return TUTORIAL_LESSONS.find((lesson) => lesson.id === id);
}
