import { useSearchParams } from 'react-router';
import { MENU_SECTION_PARAM, ONLINE_MENU_SECTION } from '@/shared/constants/routes';
import { isDemo } from '@/shared/lib/demo';
import type { MenuSection } from '../interfaces/menu';

/**
 * Reads and changes the menu section kept in the address, so the online pages can go back to it.
 *
 * @returns The open section and the functions that open the online section or close it.
 */
export const useMenuSection = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const section: MenuSection =
    !isDemo() && searchParams.get(MENU_SECTION_PARAM) === ONLINE_MENU_SECTION ? 'online' : 'main';
  const openOnline = () => setSearchParams({ [MENU_SECTION_PARAM]: ONLINE_MENU_SECTION });
  const closeOnline = () => setSearchParams({}, { replace: true });
  return { section, openOnline, closeOnline };
};
