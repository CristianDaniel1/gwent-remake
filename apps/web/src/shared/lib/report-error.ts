/**
 * Reports a handled error.
 *
 * @param context - Where the error happened.
 * @param error - Thrown value.
 */
export const reportError = (context: string, error: unknown): void => {
  console.error(`[${context}]`, error);
};

/**
 * Reports something unexpected that the app recovered from (e.g. a move the rules rejected).
 *
 * @param context - Where it happened.
 * @param detail - What happened.
 */
export const reportWarning = (context: string, detail: unknown): void => {
  console.warn(`[${context}]`, detail);
};
