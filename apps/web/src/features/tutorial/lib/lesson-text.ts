import type { TFunction } from 'i18next';

/**
 * Translates a text of a tutorial lesson.
 *
 * @param translate - Translation function.
 * @param lessonId - Lesson id.
 * @param key - Text key inside the lesson (title or steps.<step id>).
 * @returns The translated text.
 */
export const lessonText = (translate: TFunction, lessonId: string, key: string): string =>
  translate(`tutorial.lessons.${lessonId}.${key}` as never) as unknown as string;
