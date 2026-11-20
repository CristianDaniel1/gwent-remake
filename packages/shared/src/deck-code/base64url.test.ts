import { describe, expect, it } from 'vitest';
import { fromBase64Url, toBase64Url } from './base64url';

describe('base64url', () => {
  it.each([
    [[], ''],
    [[0], 'AA'],
    [[255, 254], '__4'],
    [[1, 2, 3], 'AQID'],
    [[251, 255, 191], '-_-_'],
  ])('encodes %j as %s', (bytes, text) => {
    expect(toBase64Url(bytes)).toBe(text);
    expect(fromBase64Url(text)).toEqual(bytes);
  });

  it('round-trips every byte value', () => {
    const bytes = Array.from({ length: 256 }, (_, index) => index);
    expect(fromBase64Url(toBase64Url(bytes))).toEqual(bytes);
  });

  it.each(['A', 'AB=C', 'AB+/', 'A B'])('rejects the invalid text %s', (text) => {
    expect(fromBase64Url(text)).toBeNull();
  });
});
