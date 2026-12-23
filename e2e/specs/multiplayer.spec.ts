import { SERVER_TAG, SLOW_TAG } from '../constants/e2e.constants';
import { expect, test, type Player } from '../fixtures/test';

/**
 * Starts a match in a room by code between two players.
 *
 * @param host - Player who creates the room.
 * @param guest - Player who enters with the code.
 * @returns The room code.
 */
const startCodeRoom = async (host: Player, guest: Player) => {
  const code = await host.lobby.createRoom();
  await guest.lobby.joinRoom(code);
  await expect(host.page).toHaveURL(/\/online\/game/);
  await expect(guest.page).toHaveURL(/\/online\/game/);
  return code;
};

test.describe('Multiplayer', { tag: SERVER_TAG }, () => {
  test(
    'two players finish a match in a code room and start a rematch',
    { tag: SLOW_TAG },
    async ({ openPlayer }) => {
      const host = await openPlayer('Geralt');
      const guest = await openPlayer('Ciri');
      const code = await startCodeRoom(host, guest);
      expect(code).toMatch(/^[A-Z0-9]{5}$/);
      await expect(host.page.getByRole('region', { name: guest.name })).toBeVisible();
      await expect(guest.page.getByRole('region', { name: host.name })).toBeVisible();

      await Promise.all([host.match.playWholeMatch(), guest.match.playWholeMatch()]);

      await host.page.getByRole('button', { name: 'Revanche' }).click();
      await expect(guest.page.getByText(`${host.name} quer revanche!`)).toBeVisible();
      await guest.page.getByRole('button', { name: 'Revanche' }).click();
      await expect(host.match.finishRedrawButton).toBeVisible();
      await expect(guest.match.finishRedrawButton).toBeVisible();
    },
  );

  test('plays a code room with the rules chosen by the host', async ({ openPlayer }) => {
    const host = await openPlayer('Lambert');
    const guest = await openPlayer('Eskel');
    const code = await host.lobby.createRoom(['Mãos cheias']);
    await expect(host.page.getByText('Regras: Mãos cheias')).toBeVisible();

    await guest.lobby.joinRoom(code);
    for (const player of [host, guest]) {
      await expect(player.page).toHaveURL(/\/online\/game/);
      await expect(player.match.rules).toHaveText([/^Mãos cheias/]);
      await expect(player.match.hand).toHaveAccessibleName('12 cartas na mão');
    }
  });

  test('shows reactions to the opponent until they mute them', async ({ openPlayer }) => {
    const host = await openPlayer('Vesemir');
    const guest = await openPlayer('Zoltan');
    await startCodeRoom(host, guest);
    await Promise.all([host.match.finishRedraw(), guest.match.finishRedraw()]);

    await host.match.sendEmote('Boa jogada!');
    await expect(guest.match.emoteBubble(host.name, 'Boa jogada!')).toBeVisible();
    await expect(host.match.emoteBubble(host.name, 'Boa jogada!')).toBeVisible();

    await guest.match.muteOpponent();
    await host.match.sendEmote('Obrigado!');
    await expect(host.match.emoteBubble(host.name, 'Obrigado!')).toBeVisible();

    await test.step('the reaction of the guest arrives after the muted one', async () => {
      await guest.match.sendEmote('Obrigado!');
      await expect(guest.match.emoteBubble(guest.name, 'Obrigado!')).toBeVisible();
    });
    const mutedBubbleCount = await guest.match.emoteBubble(host.name, 'Obrigado!').count();
    expect(mutedBubbleCount, 'a retrying assertion would wait for the bubble to fade').toBe(0);
  });

  test('shows an error for a room code that does not exist', async ({ openPlayer }) => {
    const player = await openPlayer('Milva');
    await player.lobby.joinRoom('ZZZZZ');
    await expect(player.lobby.error('Sala não encontrada.')).toBeVisible();
    await expect(player.page).toHaveURL(/\/online$/);
  });

  test('shows an error when the room is already full', async ({ openPlayer }) => {
    const host = await openPlayer('Regis');
    const guest = await openPlayer('Cahir');
    const code = await startCodeRoom(host, guest);

    const latecomer = await openPlayer('Angoulême');
    await latecomer.lobby.joinRoom(code);
    await expect(latecomer.lobby.error('Essa sala já está cheia.')).toBeVisible();
  });

  test('returns to the same match after reloading the page', async ({ openPlayer }) => {
    const host = await openPlayer('Dandelion');
    const guest = await openPlayer('Zoltan');
    await startCodeRoom(host, guest);

    await guest.page.reload();
    await expect(guest.page).toHaveURL(/\/online\/game/);
    await expect(guest.page.getByRole('region', { name: host.name })).toBeVisible();
    await expect(guest.match.finishRedrawButton).toBeVisible();
  });

  test('lets a spectator watch a live match without seeing any hand', async ({ openPlayer }) => {
    const host = await openPlayer('Eskel');
    const guest = await openPlayer('Lambert');
    await startCodeRoom(host, guest);

    const watcher = await openPlayer('Vesemir');
    await watcher.lobby.watch(host.name, guest.name);
    await expect(watcher.page).toHaveURL(/\/online\/watch/);
    await expect(watcher.page.getByRole('region', { name: host.name })).toBeVisible();
    await expect(watcher.page.getByText('Ao vivo')).toBeVisible();
    await expect(watcher.match.handCards).toHaveCount(0);
    await expect(host.page.getByText('1 assistindo')).toBeVisible();

    await host.match.finishRedraw();
    await guest.match.finishRedraw();
    await expect(watcher.page.getByRole('region', { name: host.name })).toBeVisible();

    await watcher.page.getByRole('button', { name: 'Parar de assistir' }).click();
    await expect(watcher.page).toHaveURL(/\/online$/);
    await expect(host.page.getByText('1 assistindo')).toBeHidden();
  });
});
