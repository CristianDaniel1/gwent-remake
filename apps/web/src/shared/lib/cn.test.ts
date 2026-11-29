import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('keeps a text size of the theme next to a text color', () => {
    expect(cn('text-body', 'text-gold')).toBe('text-body text-gold');
  });

  it('lets a later text size of the theme replace an earlier one', () => {
    expect(cn('text-body text-tan', 'text-small')).toBe('text-tan text-small');
  });
});
