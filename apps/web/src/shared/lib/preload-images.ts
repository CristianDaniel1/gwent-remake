const requested = new Set<string>();

/** Starts downloading images the page is about to show, once each, so they are cached when they appear. */
export const preloadImages = (urls: Iterable<string>) => {
  for (const url of urls) {
    if (requested.has(url)) continue;
    requested.add(url);
    const image = new Image();
    image.decoding = 'async';
    image.src = url;
  }
};

/**
 * Decodes an image ahead of time, so its first frames on screen do not stutter.
 *
 * @param url - Address of the image.
 * @param timeoutMs - Longest wait; the image then finishes loading on its own.
 */
export const decodeImage = async (url: string, timeoutMs: number): Promise<void> => {
  const image = new Image();
  image.src = url;
  if (typeof image.decode !== 'function') return;
  const decoded = image.decode().catch(() => undefined);
  const expired = new Promise<void>((resolve) => {
    setTimeout(resolve, timeoutMs);
  });
  await Promise.race([decoded, expired]);
};
