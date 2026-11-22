import { expect, test } from '../fixtures/test';

test.describe('Campaign', () => {
  test('challenges the first tavern opponent with its rules', async ({ page, match }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Campanha' }).click();
    await expect(page.getByRole('heading', { name: 'Campanha da taverna' })).toBeVisible();
    const locked = page.getByRole('listitem', { name: 'O Jarl de Skellige' });
    await expect(locked.getByText('Vença o oponente anterior para desafiar')).toBeVisible();

    const keeper = page.getByRole('listitem', { name: 'Bram, o taverneiro' });
    await keeper.getByRole('button', { name: 'Desafiar' }).click();
    await expect(match.finishRedrawButton).toBeVisible();
  });
});
