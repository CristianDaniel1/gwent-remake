/** Whether this is a development build. */
export const IS_DEV = import.meta.env.DEV;

/**
 * Whether this is the demo build (`vite build --mode demo`), published without the server: only the
 * matches against the computer, the campaign and the daily challenge work, with progress kept in
 * the browser.
 */
export const IS_DEMO = import.meta.env.MODE === 'demo';

/** Public path the app is served from, with a trailing slash. */
export const BASE_URL = import.meta.env.BASE_URL;
