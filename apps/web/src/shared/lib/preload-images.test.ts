import { describe, expect, it, vi } from 'vitest';
import { preloadImages } from './preload-images';

describe('preloadImages', () => {
  it('requests each image only once', () => {
    const requested: string[] = [];
    vi.spyOn(HTMLImageElement.prototype, 'src', 'set').mockImplementation((url: string) => {
      requested.push(url);
    });

    preloadImages(['/a.webp', '/b.webp', '/a.webp']);
    preloadImages(['/b.webp', '/c.webp']);

    expect(requested).toEqual(['/a.webp', '/b.webp', '/c.webp']);
    vi.restoreAllMocks();
  });
});
