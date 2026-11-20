import { expect, test } from '../fixtures/test';

test.describe('Tutorial', () => {
  test('guides the first lesson step by step until the win', async ({ page, match }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Tutorial' }).click();
    await page.getByRole('button', { name: /^Lição 1/ }).click();

    const coach = page.getByRole('region', { name: 'Instruções do tutorial' });
    await expect(coach.getByText('Passo 1 de 4')).toBeVisible();
    await expect(match.passButton).toBeDisabled();
    await coach.getByRole('button', { name: 'Próximo' }).click();

    await expect(coach.getByTestId('lesson-step')).toContainText('Jogue Vesemir');
    await match.playCard('Vesemir');
    await expect(coach.getByTestId('lesson-step')).toContainText('Keira Metz');
    await match.playCard('Keira Metz');
    await expect(coach.getByTestId('lesson-step')).toContainText('passe para vencer');
    await match.waitForMyTurn();
    await match.passButton.click();

    await expect(match.endScreen).toHaveAccessibleName('Vitória!');
    await expect(page.getByText('Lição concluída!')).toBeVisible();
    await page.getByRole('button', { name: 'Próxima lição' }).click();
    await expect(coach.getByRole('heading')).toHaveText('Clima e Corneta');
  });

  test('keeps the other cards unplayable during a step', async ({ page, match }) => {
    await page.goto('/tutorial/basics');
    await page.getByRole('button', { name: 'Próximo' }).click();
    await expect(match.hand.getByRole('button')).toHaveCount(1);
    await expect(match.hand.getByRole('button', { name: 'Vesemir' })).toBeVisible();
    await expect(match.hand.getByRole('img', { name: 'Keira Metz' })).toBeVisible();
  });
});
