import { cardDefId, type GameAction } from '@gwent/engine';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { useGameStore } from '@/features/game';
import { renderWithProviders } from '@/test/render';
import { LessonPage } from './LessonPage';
import { useTutorialProgressStore } from './store/tutorial-progress.store';
import { TutorialPage } from './TutorialPage';

const initial = useTutorialProgressStore.getState();
afterEach(() => {
  useTutorialProgressStore.setState(initial, true);
  useGameStore.getState().leave();
  localStorage.clear();
});

const renderLesson = (id: string) =>
  renderWithProviders(<LessonPage />, {
    route: { path: '/tutorial/:id', entry: `/tutorial/${id}` },
  });

/**
 * Builds the action that plays a card of the human's hand.
 *
 * @param defId - Card definition id.
 * @returns The play action.
 */
const playOf = (defId: number): GameAction => {
  const match = useGameStore.getState().match;
  const cardId = match?.state.players.p1.hand.find(
    (id) => match.state.cards[id]?.defId === cardDefId(defId),
  );
  if (!cardId) throw new Error(`card ${defId} is not in the hand`);
  return { type: 'PLAY_CARD', player: 'p1', cardId };
};

describe('TutorialPage', () => {
  it('lists the lessons in order and marks the finished ones', () => {
    useTutorialProgressStore.getState().markFinished('basics');
    renderWithProviders(<TutorialPage />);
    const lessons = within(screen.getByRole('list')).getAllByRole('button');
    expect(lessons[0]).toHaveTextContent('Lição 1 · Unidades e rodadas');
    expect(lessons[0]).toHaveTextContent('Concluída');
    expect(lessons[1]).toHaveTextContent('Lição 2 · Clima e Corneta');
    expect(lessons[1]).not.toHaveTextContent('Concluída');
  });
});

describe('LessonPage', () => {
  it('explains first and allows no move until the player goes on', async () => {
    renderLesson('basics');
    const coach = screen.getByRole('region', { name: 'Instruções do tutorial' });
    expect(within(coach).getByText('Passo 1 de 4')).toBeInTheDocument();
    expect(within(coach).getByTestId('lesson-step')).toHaveTextContent(
      /A partida tem até três rodadas/,
    );
    expect(useGameStore.getState().dispatch(playOf(13))).toBe(false);

    await userEvent.click(within(coach).getByRole('button', { name: 'Próximo' }));
    expect(within(coach).getByTestId('lesson-step')).toHaveTextContent(/Jogue Vesemir/);
  });

  it('allows only the card of the current step', async () => {
    renderLesson('basics');
    await userEvent.click(screen.getByRole('button', { name: 'Próximo' }));
    const { dispatch } = useGameStore.getState();
    expect(dispatch(playOf(38))).toBe(false);
    expect(dispatch({ type: 'PASS', player: 'p1' })).toBe(false);
    expect(dispatch(playOf(13))).toBe(true);
  });

  it('lifts the limit when the player leaves the lesson', () => {
    const { unmount } = renderLesson('basics');
    expect(useGameStore.getState().actionFilter).not.toBeNull();
    unmount();
    expect(useGameStore.getState().actionFilter).toBeNull();
  });
});
