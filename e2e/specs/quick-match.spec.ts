import { SERVER_TAG } from '../constants/e2e.constants';
import { expect, test } from '../fixtures/test';

test.describe('Quick match', { tag: SERVER_TAG }, () => {
  test('closes the room and tells the opponent when a player leaves', async ({ openPlayer }) => {
    const first = await openPlayer('Yennefer');
    const second = await openPlayer('Triss');
    await first.lobby.quickMatch();
    await expect(first.lobby.searching).toBeVisible();
    await second.lobby.quickMatch();
    await expect(first.page).toHaveURL(/\/online\/game/);
    await expect(second.page).toHaveURL(/\/online\/game/);

    await second.match.finishRedraw();
    await second.match.leave();
    await expect(
      first.page.getByRole('dialog', { name: 'O oponente saiu da partida.' }),
    ).toBeVisible();
  });

  test('leaves the queue when the search is cancelled', async ({ openPlayer }) => {
    const first = await openPlayer('Keira');
    await first.lobby.quickMatch();
    await expect(first.lobby.searching).toBeVisible();
    await first.lobby.cancelSearch();
    await expect(first.lobby.searching).toBeHidden();
    await expect(first.lobby.quickMatchButton).toBeVisible();

    const second = await openPlayer('Shani');
    await second.lobby.quickMatch();
    await expect(second.lobby.searching).toBeVisible();
    await expect(first.page).toHaveURL(/\/online$/);
    await second.lobby.cancelSearch();
  });
});
