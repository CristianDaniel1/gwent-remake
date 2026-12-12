/**
 * Tells whether a value is a plain object (not null and not an array).
 *
 * @param value - Value to check.
 * @returns True for an object whose keys can be read.
 */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Tells whether a value is one of a list of options.
 *
 * @param options - Accepted values.
 * @param value - Value to check.
 * @returns True when the value is in the list.
 */
export const isOneOf = <T>(options: readonly T[], value: unknown): value is T =>
  (options as readonly unknown[]).includes(value);
