import { Outlet } from 'react-router';
import { NavigationProgress } from './NavigationProgress';

export const RootLayout = () => (
  <>
    <NavigationProgress />
    <Outlet />
  </>
);
