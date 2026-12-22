import type { Profile } from '@gwent/shared';
import { apiServer, http, HttpResponse } from './msw';

/** Account the API mocks sign in with. */
export const TEST_PROFILE: Profile = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Ciri',
  username: 'ciri',
  createdAt: '2026-01-01T00:00:00.000Z',
};

/** Response of the API when the session is over. */
export const unauthorized = () =>
  HttpResponse.json(
    { statusCode: 401, error: 'UNAUTHORIZED', message: 'Sign in to continue' },
    { status: 401 },
  );

/** Makes the mocked server reachable. */
export const mockOnline = () =>
  apiServer.use(http.get('*/api/health', () => HttpResponse.json({ status: 'ok' })));

/** Makes the mocked server reachable with an account signed in. */
export const mockSignedIn = (profile: Profile = TEST_PROFILE) => {
  mockOnline();
  apiServer.use(http.get('*/api/auth/session', () => HttpResponse.json({ profile })));
};

/** Makes the mocked server reachable with nobody signed in. */
export const mockSignedOut = () => {
  mockOnline();
  apiServer.use(http.get('*/api/auth/session', () => HttpResponse.json({})));
};
