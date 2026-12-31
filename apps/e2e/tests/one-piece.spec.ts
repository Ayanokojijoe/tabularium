import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { inviteLink, joinWithInvite, newDevice, newPhone, startTable } from './helpers';

const system = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf-8');
const NEW = system('../../../packages/one-piece/src/sistema.fixture.json');
const OLD = system('./dados/one-piece-1.0.0.json');

async function install(page: Page, json: string) {
  await page.goto('#/sistemas');
  await page.getByRole('button', { name: 'Importar sistema' }).click();
  await page.getByRole('dialog').getByRole('textbox').fill(json);
  await page.getByRole('dialog').getByRole('button', { name: 'Importar' }).last().click();
  await expect(page.getByRole('dialog')).toBeHidden();
}
async function newSheet(page: Page, name: string) {
  await page.goto('#/fichas');
  await page.getByRole('button', { name: 'Nova ficha' }).first().click();
  await page.getByLabel('Nome do personagem').fill(name);
  await page.getByLabel('Sistema').click();
  await page.getByRole('option', { name: /One Piece/ }).click();
  await page.getByRole('button', { name: 'Criar ficha' }).click();
}
const inside = (page: Page) => page.frameLocator('iframe');
/** Sai do passo a passo e vai à folha. */
const toSheet = (page: Page) =>
  inside(page).getByRole('button', { name: 'Ficha', exact: true }).last().click();

test('One Piece: a ficha se guarda, e o Mestre e o jogador veem a mesma', async ({ browser }) => {
  test.setTimeout(120_000);
  const gm = await newDevice(browser);
  const player = await newDevice(browser);
  await install(gm, NEW);
  await install(player, NEW);
  await gm.goto('#/campanhas');
  await gm.getByRole('button', { name: 'Nova campanha' }).click();
  await gm.getByLabel('Nome da campanha').fill('Rota Torta');
  await gm.getByLabel('Seu nome (como os jogadores verão)').fill('Paulo');
  await gm.getByLabel('Sistema').click();
  await gm.getByRole('option', { name: /One Piece/ }).click();
  await gm.getByRole('button', { name: 'Criar campanha' }).click();
  await expect(gm).toHaveURL(/#\/campanhas\/[\w-]+$/);
  const home = gm.url();

  await joinWithInvite(player, await inviteLink(gm), 'Ana', 'Nami de Souza');
  await startTable(gm, player, 'Ana');
  await player.getByRole('link', { name: 'Abrir ficha' }).click();
  await expect(inside(player).getByText('De que lado você está?')).toBeVisible();
  await toSheet(player);
  await inside(player).getByLabel('Epíteto').fill('a Gata do Cais');

  // O Mestre abre a ficha do jogador e tira vida; chega ao jogador.
  await gm.goto(home);
  const id = /fichas\/([\w-]+)/.exec(player.url())?.[1] ?? '';
  await gm.goto(`${home}/jogadores/${id}`);
  await expect(inside(gm).getByLabel('Epíteto')).toHaveValue('a Gata do Cais');
  await inside(gm)
    .getByRole('button', { name: /^HP 10/ })
    .click();
  await inside(gm).getByRole('button', { name: 'Levar dano' }).click();
  await expect(inside(player).getByRole('button', { name: /^HP 5 / })).toBeVisible();

  // O que o jogador muda enquanto isso não some.
  await inside(player).getByLabel('Epíteto').fill('a Gata');
  await expect(inside(gm).getByLabel('Epíteto')).toHaveValue('a Gata');
  await expect(inside(gm).getByRole('button', { name: /^HP 5 / })).toBeVisible();

  // O teste do jogador aparece no registro da mesa.
  await inside(player).getByRole('button', { name: 'Rolar', exact: true }).last().click();
  await inside(player)
    .getByRole('button', { name: /Iniciativa/ })
    .last()
    .click();
  await inside(player)
    .getByRole('dialog')
    .getByRole('button', { name: 'Rolar', exact: true })
    .click();
  await gm.goto(home);
  await expect(gm.getByText('Iniciativa').first()).toBeVisible();

  // As ferramentas veem quem está jogando.
  await gm.goto(`${home}/monstros`);
  await expect(inside(gm).getByText('Nami de Souza').first()).toBeVisible();
  await inside(gm).getByRole('button', { name: 'Frutas' }).click();
  await player.waitForTimeout(600);
  await player.reload();
  await toSheet(player);
  await expect(inside(player).getByLabel('Epíteto')).toHaveValue('a Gata');
  await player.getByRole('tab', { name: 'Navio' }).click();
  await expect(player.locator('.op-inteiro')).toContainText(/navio/i);
  await player.waitForTimeout(900);
});

test('One Piece: a ficha da versão 1.0.0 passa para a nova sem perder nada', async ({ page }) => {
  await install(page, OLD);
  await newSheet(page, 'Tamara Quill');
  await page.getByRole('tab', { name: 'Pirata' }).click();
  await page.getByRole('button', { name: 'Editar sonho e caminho' }).click();
  await page.getByLabel('Sonho', { exact: true }).fill('Ver o fim do mar');
  await page.getByRole('button', { name: 'Pronto' }).click();
  const url = page.url();
  await install(page, NEW);
  await page.goto(url);
  await toSheet(page);
  await expect(inside(page).getByText('Ver o fim do mar').first()).toBeVisible();
  await expect(inside(page).getByLabel('Nome', { exact: true })).toHaveValue('Tamara Quill');
});

test('One Piece no celular: a folha cabe na tela e guarda', async ({ browser }) => {
  const phone = await newPhone(browser);
  const gm = await newDevice(browser);
  await install(gm, NEW);
  // No celular não há importação de sistema: ele chega pela mesa.
  await gm.goto('#/campanhas');
  await gm.getByRole('button', { name: 'Nova campanha' }).click();
  await gm.getByLabel('Nome da campanha').fill('Rota Torta');
  await gm.getByLabel('Seu nome (como os jogadores verão)').fill('Paulo');
  await gm.getByLabel('Sistema').click();
  await gm.getByRole('option', { name: /One Piece/ }).click();
  await gm.getByRole('button', { name: 'Criar campanha' }).click();
  const link = await inviteLink(gm);
  await gm.getByRole('button', { name: 'Iniciar sessão' }).click();
  await phone.goto(link);
  await phone.getByLabel('Seu nome na mesa').fill('Ana');
  await phone.getByLabel('Nome do personagem').fill('Nami');
  await phone.getByRole('button', { name: 'Entrar na mesa' }).click();
  await toSheet(phone);
  await inside(phone).getByLabel('Epíteto').fill('a Gata');
  const wide = await phone.evaluate(() => {
    const frame = document.querySelector('iframe')?.contentDocument?.documentElement;
    return [document.documentElement.scrollWidth, frame?.scrollWidth ?? 0];
  });
  expect(Math.max(...wide)).toBeLessThanOrEqual(390);
  await phone.waitForTimeout(600);
  await phone.reload();
  await toSheet(phone);
  await expect(inside(phone).getByLabel('Epíteto')).toHaveValue('a Gata');

  // No Android quem salva é o app: a página sozinha não baixa arquivo.
  await phone.evaluate(() => {
    const saved: string[] = [];
    Object.assign(window, {
      saved,
      TabulariumAndroid: {
        saveStart: (name: string, type: string) => saved.push(name, type),
        savePart: (part: string) => saved.push(atob(part)),
        saveEnd: () => Reflect.get(window, 'tabulariumSaved')(true),
      },
    });
  });
  await inside(phone).getByRole('button', { name: 'Salvar JSON' }).last().click();
  await expect(inside(phone).getByText('Arquivo salvo', { exact: true })).toBeVisible();
  const [name, type, content] = await phone.evaluate(
    () => Reflect.get(window, 'saved') as string[],
  );
  expect([name, type]).toEqual(['nami.json', 'application/json']);
  expect(JSON.parse(content ?? '')).toMatchObject({ app: 'one-piece' });
});
