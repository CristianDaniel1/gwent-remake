import { describe, expect, it } from 'vitest';
import { COIN_CROPS, COIN_TOSS_FACES, NOTICE_ICONS } from './notices';

describe('coin toss notices', () => {
  it('lands the coin on the face of the notice icon and shows the other face below', () => {
    for (const [key, faces] of Object.entries(COIN_TOSS_FACES)) {
      expect(faces?.up).toBe(NOTICE_ICONS[key]);
      expect(faces?.down).not.toBe(faces?.up);
    }
  });

  it('flips the coin for every notice of who starts, tossed or chosen', () => {
    for (const key of ['me-coin', 'op-coin', 'me-first', 'op-first'])
      expect(COIN_TOSS_FACES[key]).toBeDefined();
  });

  it('crops every coin face', () => {
    for (const faces of Object.values(COIN_TOSS_FACES)) {
      expect(COIN_CROPS[faces?.up ?? '']).toBeDefined();
      expect(COIN_CROPS[faces?.down ?? '']).toBeDefined();
    }
  });
});
