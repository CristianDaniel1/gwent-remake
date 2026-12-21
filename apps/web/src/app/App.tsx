import { RouterProvider } from 'react-router';
import { MusicPlayer } from '@/features/settings';
import { Providers } from './providers';
import { router } from './router';

export const App = () => (
  <Providers>
    <RouterProvider router={router} />
    <MusicPlayer />
  </Providers>
);
