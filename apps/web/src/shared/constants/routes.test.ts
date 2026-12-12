import { describe, expect, it } from 'vitest';
import { ROUTES } from './routes';

describe('ROUTES', () => {
  it('builds the addresses of pages with parameters', () => {
    expect(ROUTES.onlineMenu).toBe('/?menu=online');
    expect(ROUTES.campaignMatch('tavern-keeper')).toBe('/campaign/tavern-keeper');
    expect(ROUTES.campaignDeckBuilder('tavern-keeper')).toBe(
      '/deck-builder?campaign=tavern-keeper',
    );
    expect(ROUTES.tournament('ABCDE')).toBe('/tournaments/ABCDE');
    expect(ROUTES.replay('match-id')).toBe('/replay/match-id');
    expect(ROUTES.localReplay()).toBe('/replay/local');
    expect(ROUTES.localReplay('history')).toBe('/replay/local?from=history');
  });
});
