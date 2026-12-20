/**
 * Tells whether this is the demo build (`vite build --mode demo`), published without the server:
 * only the matches against the computer, the campaign and the daily challenge work, with progress
 * kept in the browser.
 *
 * @returns True in the demo mode.
 */
export const isDemo = (): boolean => import.meta.env.MODE === 'demo';
