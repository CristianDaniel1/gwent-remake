import { createBrowserRouter } from 'react-router';
import { ErrorBoundary } from './ErrorBoundary';

export const router = createBrowserRouter([
  {
    path: '/',
    ErrorBoundary,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/features/menu')).MenuPage }),
      },
      {
        path: 'deck-builder',
        lazy: async () => ({
          Component: (await import('@/features/deck-builder')).DeckBuilderPage,
        }),
      },
      {
        path: 'collection',
        lazy: async () => ({ Component: (await import('@/features/collection')).CollectionPage }),
      },
      {
        path: 'achievements',
        lazy: async () => ({
          Component: (await import('@/features/achievements')).AchievementsPage,
        }),
      },
      {
        path: 'account',
        lazy: async () => ({ Component: (await import('@/features/server')).AccountPage }),
      },
      {
        path: 'history',
        lazy: async () => ({ Component: (await import('@/features/server')).HistoryPage }),
      },
      {
        path: 'online',
        lazy: async () => ({ Component: (await import('@/features/online')).LobbyPage }),
      },
      {
        path: 'online/watch',
        lazy: async () => ({ Component: (await import('@/features/online')).SpectatePage }),
      },
      {
        path: 'online/game',
        lazy: async () => ({ Component: (await import('@/features/online')).OnlineGamePage }),
      },
      {
        path: 'replay/:id',
        lazy: async () => ({ Component: (await import('@/features/replay')).ReplayPage }),
      },
      {
        path: 'campaign',
        lazy: async () => ({ Component: (await import('@/features/campaign')).CampaignPage }),
      },
      {
        path: 'campaign/:id',
        lazy: async () => ({
          Component: (await import('@/features/campaign')).CampaignGamePage,
        }),
      },
      {
        path: 'tournaments',
        lazy: async () => ({
          Component: (await import('@/features/tournaments')).TournamentsPage,
        }),
      },
      {
        path: 'tournaments/:code',
        lazy: async () => ({
          Component: (await import('@/features/tournaments')).TournamentPage,
        }),
      },
      {
        path: 'daily',
        lazy: async () => ({ Component: (await import('@/features/daily')).DailyPage }),
      },
      {
        path: 'daily/play',
        lazy: async () => ({ Component: (await import('@/features/daily')).DailyGamePage }),
      },
      {
        path: 'tutorial',
        lazy: async () => ({ Component: (await import('@/features/tutorial')).TutorialPage }),
      },
      {
        path: 'tutorial/:id',
        lazy: async () => ({ Component: (await import('@/features/tutorial')).LessonPage }),
      },
      {
        path: 'puzzles',
        lazy: async () => ({ Component: (await import('@/features/puzzles')).PuzzlesPage }),
      },
      {
        path: 'puzzles/:id',
        lazy: async () => ({ Component: (await import('@/features/puzzles')).PuzzleGamePage }),
      },
      {
        path: 'game',
        lazy: async () => ({ Component: (await import('@/features/game')).GamePage }),
      },
    ],
  },
]);
