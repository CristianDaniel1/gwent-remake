import { createBrowserRouter } from 'react-router';
import { ROUTE_PATTERNS, ROUTES } from '@/shared/constants/routes';
import { ErrorBoundary } from './ErrorBoundary';
import { RootLayout } from './RootLayout';

export const router = createBrowserRouter([
  {
    path: ROUTES.menu,
    Component: RootLayout,
    ErrorBoundary,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/features/menu')).MenuPage }),
      },
      {
        path: ROUTES.deckBuilder,
        lazy: async () => ({
          Component: (await import('@/features/deck-builder')).DeckBuilderPage,
        }),
      },
      {
        path: ROUTES.collection,
        lazy: async () => ({ Component: (await import('@/features/collection')).CollectionPage }),
      },
      {
        path: ROUTES.achievements,
        lazy: async () => ({
          Component: (await import('@/features/achievements')).AchievementsPage,
        }),
      },
      {
        path: ROUTES.account,
        lazy: async () => ({
          Component: (await import('@/pages/account/AccountPage')).AccountPage,
        }),
      },
      {
        path: ROUTES.history,
        lazy: async () => ({ Component: (await import('@/features/history')).HistoryPage }),
      },
      {
        path: ROUTES.online,
        lazy: async () => ({ Component: (await import('@/features/online')).LobbyPage }),
      },
      {
        path: ROUTES.spectate,
        lazy: async () => ({ Component: (await import('@/features/online')).SpectatePage }),
      },
      {
        path: ROUTES.onlineMatch,
        lazy: async () => ({ Component: (await import('@/features/online')).OnlineGamePage }),
      },
      {
        path: ROUTE_PATTERNS.replay,
        lazy: async () => ({ Component: (await import('@/features/replay')).ReplayPage }),
      },
      {
        path: ROUTES.campaign,
        lazy: async () => ({ Component: (await import('@/features/campaign')).CampaignPage }),
      },
      {
        path: ROUTE_PATTERNS.campaignMatch,
        lazy: async () => ({
          Component: (await import('@/features/campaign')).CampaignGamePage,
        }),
      },
      {
        path: ROUTES.tournaments,
        lazy: async () => ({
          Component: (await import('@/features/tournaments')).TournamentsPage,
        }),
      },
      {
        path: ROUTE_PATTERNS.tournament,
        lazy: async () => ({
          Component: (await import('@/features/tournaments')).TournamentPage,
        }),
      },
      {
        path: ROUTES.daily,
        lazy: async () => ({ Component: (await import('@/features/daily')).DailyPage }),
      },
      {
        path: ROUTES.dailyMatch,
        lazy: async () => ({ Component: (await import('@/features/daily')).DailyGamePage }),
      },
      {
        path: ROUTES.game,
        lazy: async () => ({ Component: (await import('@/features/game')).GamePage }),
      },
    ],
  },
]);
