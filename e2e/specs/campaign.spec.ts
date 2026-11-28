import { expect, test } from '../fixtures/test';

test.describe('Campaign', () => {
  test('challenges the first tavern opponent with its rules', async ({ page, match }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Campanha' }).click();
    await expect(page.getByRole('heading', { name: 'Campanha da taverna' })).toBeVisible();
    await page.getByRole('button', { name: 'O Jarl de Skellige' }).click();
    const locked = page.getByRole('region', { name: 'O Jarl de Skellige' });
    await expect(locked.getByText('Vença o oponente anterior para desafiar')).toBeVisible();

    await page.getByRole('button', { name: 'Bram, o taverneiro' }).click();
    const keeper = page.getByRole('region', { name: 'Bram, o taverneiro' });
    await keeper.getByRole('button', { name: 'Desafiar' }).click();

    await expect(page.getByRole('heading', { name: 'Baralho da campanha' })).toBeVisible();
    await expect(page.getByText('Seu oponente: Bram, o taverneiro')).toBeVisible();
    await page.getByRole('button', { name: 'Desafiar' }).click();

    await expect(page).toHaveURL(/\/campaign\/tavern-keeper$/);
    await expect(match.finishRedrawButton).toBeVisible();
  });
});
