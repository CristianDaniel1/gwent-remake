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
