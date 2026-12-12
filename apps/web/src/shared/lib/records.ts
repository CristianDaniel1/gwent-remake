/**
 * Builds an object with one value for each key.
 *
 * @param keys - Every key of the object.
 * @param valueOf - Value of one key.
 * @returns The object, typed with every key present.
 */
export const recordOf = <K extends string, V>(
  keys: readonly K[],
  valueOf: (key: K) => V,
): Record<K, V> =>
  // Every key gets a value, which Object.fromEntries cannot tell the type system
  Object.fromEntries(keys.map((key) => [key, valueOf(key)])) as Record<K, V>;
