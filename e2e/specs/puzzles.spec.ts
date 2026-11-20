import { expect, test } from '../fixtures/test';

test.describe('Puzzles', () => {
  test.beforeEach(async ({ puzzles }) => {
    await puzzles.openFromMenu();
  });

  test('solves a puzzle, keeps it solved and offers the next one', async ({
    page,
    puzzles,
    match,
  }) => {
    await expect(puzzles.progress).toHaveText(/^0 de \d+ resolvidos$/);
    await puzzles.open('A ordem importa');
    await expect(puzzles.briefing.getByRole('heading')).toHaveText('A ordem importa');

    await match.playCard('Queimar');
    await match.playCard('Dandelion');

    await expect(puzzles.endScreen).toHaveAccessibleName('Vitória!');
    await expect(page.getByText('Quebra-cabeça resolvido!')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Voltar aos quebra-cabeças' })).toBeVisible();
    await page.getByRole('button', { name: 'Próximo quebra-cabeça' }).click();
    await expect(puzzles.briefing.getByRole('heading')).toHaveText('Espião no cemitério');

    await page.goto('/puzzles');
    await expect(puzzles.progress).toHaveText(/^1 de \d+ resolvidos$/);
    await expect(page.getByRole('button', { name: /^A ordem importa/ })).toContainText('Resolvido');
  });

  test('fails a puzzle played in the wrong order and restarts it', async ({
    page,
    puzzles,
    match,
  }) => {
    await puzzles.open('A ordem importa');
    await match.playCard('Dandelion');
    await match.playCard('Queimar');

    await expect(puzzles.endScreen).toHaveAccessibleName('Derrota');
    await expect(page.getByText('Não foi dessa vez. Tente outra ordem de jogadas.')).toBeVisible();
    await page.getByRole('button', { name: 'Tentar de novo' }).click();
    await expect(match.hand).toHaveAccessibleName('2 cartas na mão');
  });
});
