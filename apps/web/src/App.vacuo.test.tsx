import { inviteFor, shipValues, type ListItem, type SystemTemplate } from '@tabula/domain';
import { TabulaDatabase } from '@tabula/storage';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { createServices, type Services } from './app/services';
import { ATTRIBUTES, SKILLS, VACUO_TEMPLATE_ID } from './components/sheet/vacuo/rules';

let db: TabulaDatabase;
let services: Services;
/** A face que todo dado mostra. */
let face: number;

beforeEach(() => {
  window.location.hash = '';
  face = 6;
  db = new TabulaDatabase(`ui-vacuo-${crypto.randomUUID()}`);
  services = createServices(db, { dieRoller: () => face });
});

afterEach(async () => {
  cleanup();
  db.close();
  await db.delete();
});

const field = <T extends string>(id: string, type: T) => ({ id, key: id, label: id, type });
const number = (id: string, initial = 0) => ({ ...field(id, 'number'), default: initial });
const die = (id: string, valueOf: (face: number) => number) => ({
  id,
  name: id,
  faces: [1, 2, 3, 4, 5, 6].map((side) => ({ label: String(side), value: valueOf(side) })),
});

/** O mínimo do sistema que a ficha própria usa. */
const TEMPLATE: SystemTemplate = {
  id: VACUO_TEMPLATE_ID,
  version: '1.0.0',
  name: 'Vácuo',
  source: 'local',
  checkDice: '1dBase',
  dice: [
    die('Base', (side) => (side === 6 ? 1 : 0)),
    die('Estresse', (side) => (side === 6 ? 1 : 0)),
    die('Suprimento', (side) => (side === 1 ? 1 : 0)),
    die('Dezena', (side) => side * 10),
  ],
  fields: [
    ...ATTRIBUTES.flatMap(([id]) => [
      number(id, 3),
      { ...field(`${id}_total`, 'computed'), formula: `@${id}` },
    ]),
    ...SKILLS.map(([id]) => number(id)),
    { ...field('vida', 'resource'), max: '@for_total', default: 3 },
    { ...field('estresse', 'resource'), max: '10', default: 0 },
    { ...field('radiacao', 'resource'), max: '10', default: 0 },
    ...['comida', 'agua', 'xp', 'historia', 'nave_ar'].map((id) => number(id)),
    ...['faminto', 'desidratado', 'exausto', 'congelando', 'sintetico'].map((id) =>
      field(id, 'boolean'),
    ),
    ...['tema', 'carreira', 'panico', 'panico_efeito'].map((id) => field(id, 'text')),
    { ...field('sis_suporte', 'text') },
    { ...field('armadura', 'computed'), formula: '0' },
    ...(
      [
        ['armas', ['nome', 'pericia'], ['bonus', 'dano', 'recargas'], ['usa_municao', 'vazia']],
        ['equipamento', ['nome', 'descricao'], ['peso', 'armadura'], ['vestido']],
        ['talentos', ['nome', 'descricao'], ['vida', 'carga'], []],
        ['ferimentos', ['nome', 'efeito', 'mata'], ['dias'], ['curado']],
      ] as const
    ).map(([id, texts, numbers, booleans]) => ({
      ...field(id, 'list'),
      itemFields: [
        ...texts.map((key) => field(key, 'text')),
        ...numbers.map((key) => number(key)),
        ...booleans.map((key) => field(key, 'boolean')),
      ],
    })),
  ],
  layouts: {
    full: [
      {
        kind: 'section',
        title: 'Sinais vitais',
        columns: 1,
        children: [{ kind: 'field', fieldId: 'vida' }],
      },
    ],
  },
};

async function openSheet(
  values: Record<string, unknown> = { carreira: 'Piloto' },
  sheetId?: string,
) {
  await services.files.installTemplate(TEMPLATE);
  const id =
    sheetId ?? (await services.sheets.create({ name: 'Tomás Teles', templateId: TEMPLATE.id })).id;
  for (const [key, value] of Object.entries(values)) {
    await services.sheets.setValue(id, key, value as never);
  }
  window.location.hash = `#/fichas/${id}`;
  render(<App services={services} />);
  // Com a janela de criação aberta, o resto da folha sai da árvore de acessibilidade.
  await screen.findByRole(
    'button',
    { name: /^Testar Mobilidade/, hidden: true },
    { timeout: 5000 },
  );
  const stored = async () => (await services.sheetRepository.get(id))?.values ?? {};
  return { user: userEvent.setup(), stored };
}
const result = () => screen.findByRole('status');

describe('Vácuo', () => {
  it('rola a perícia, força e cobra o Estresse', async () => {
    const { user, stored } = await openSheet({
      carreira: 'Piloto',
      mobilidade: 2,
      estresse: { current: 1 },
    });
    face = 3;
    await user.click(screen.getByRole('button', { name: 'Testar Mobilidade, 2' }));
    await user.click(await screen.findByRole('button', { name: 'Rolar 6 dados' }));
    expect(within(await result()).getByText('0 sucessos')).toBeInTheDocument();
    expect(within(await result()).getAllByRole('img')).toHaveLength(6);

    face = 6;
    await user.click(screen.getByRole('button', { name: /^Forçar/ }));
    expect(await screen.findByText('7 sucessos')).toBeInTheDocument();
    await waitFor(async () => expect((await stored()).estresse).toMatchObject({ current: 2 }));
    // Só dá para forçar uma vez.
    expect(screen.queryByRole('button', { name: /^Forçar/ })).not.toBeInTheDocument();
  });

  it('1 no dado de Estresse esvazia a arma e pede o teste de pânico', async () => {
    const weapon: ListItem = {
      id: 'a',
      values: {
        nome: 'Pistola',
        pericia: 'distancia',
        bonus: 1,
        dano: 1,
        recargas: 2,
        usa_municao: true,
      },
    };
    const { user, stored } = await openSheet({ estresse: { current: 9 }, armas: [weapon] });
    face = 1;
    await user.click(await screen.findByRole('button', { name: 'Atacar com Pistola, 4 dados' }));
    await user.click(await screen.findByRole('button', { name: 'Rolar 13 dados' }));
    await waitFor(async () =>
      expect(((await stored()).armas as ListItem[])[0]?.values.vazia).toBe(true),
    );
    expect(screen.queryByRole('button', { name: /^Forçar/ })).not.toBeInTheDocument();

    await user.click(within(await result()).getByRole('button', { name: 'Teste de pânico' }));
    // Um dado (1) mais 9 de Estresse.
    expect(await screen.findByText('Total 10.')).toBeInTheDocument();
    expect(screen.getByText('A ação falha.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Recarregar Pistola. Restam 2' }));
    await waitFor(async () =>
      expect(((await stored()).armas as ListItem[])[0]?.values).toMatchObject({
        vazia: false,
        recargas: 1,
      }),
    );
  });

  it('dano que zera a Vida pede o ferimento, sorteado da tabela', async () => {
    const { user, stored } = await openSheet();
    await user.click(screen.getByRole('button', { name: 'Dano' }));
    const more = await screen.findByRole('button', { name: /^Dano da arma.*mais$/ });
    await user.click(more);
    await user.click(more);
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));

    const dialog = await screen.findByRole('dialog', { name: 'Ferimento crítico' });
    face = 1;
    await user.click(within(dialog).getByRole('button', { name: 'Rolar na tabela' }));
    await user.click(within(dialog).getByRole('button', { name: 'Salvar' }));
    await waitFor(async () => {
      const values = await stored();
      expect(values.vida).toMatchObject({ current: 0 });
      expect(values.ferimentos).toHaveLength(1);
    });
    expect(screen.getByText('Caído.')).toBeInTheDocument();
  });

  it('passar o dia rola comida e água separadas, e quem fica sem passa fome', async () => {
    const { user, stored } = await openSheet({ carreira: 'Piloto', comida: 1, agua: 4 });
    face = 1;
    await user.click(screen.getByRole('button', { name: 'Descansar' }));
    await user.click(await screen.findByRole('button', { name: /^Passar um dia/ }));
    await waitFor(async () =>
      expect(await stored()).toMatchObject({
        comida: 0,
        agua: 0,
        faminto: true,
        desidratado: true,
        estresse: { current: 2 },
      }),
    );
  });

  it('a ficha em branco já abre na criação, e a nave sai pronta de lá', async () => {
    const { user, stored } = await openSheet({});
    await user.click(await screen.findByRole('button', { name: 'Sortear tudo' }));
    await waitFor(async () => {
      const values = await stored();
      expect(values.carreira).toBeTruthy();
      expect(values.talentos).toHaveLength(1);
    });
    await user.keyboard('{Escape}');

    const sides = screen.getByRole('tablist', { name: 'Lados da ficha' });
    await user.click(within(sides).getByRole('tab', { name: 'Nave' }));
    await user.click(await screen.findByRole('button', { name: /^Suporte de vida: funcionando/ }));
    await waitFor(async () => expect((await stored()).sis_suporte).toBe('defeito'));
  });

  it('a aparência muda na hora, e avisa quando o sistema é antigo', async () => {
    const { user, stored } = await openSheet();
    await user.click(screen.getByRole('button', { name: /Aparência/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Aparência' });
    await user.click(within(dialog).getByRole('button', { name: /^Colônia/ }));
    await waitFor(async () => expect((await stored()).tema).toBe('colonia'));
    expect(dialog).toHaveAttribute('data-tema', 'colonia');
    expect(within(dialog).getByText(/sistema AlienRPG instalado é antigo/)).toBeInTheDocument();
  });

  it('na campanha, a nave é a de toda a tripulação', async () => {
    const gmDb = new TabulaDatabase(`ui-vacuo-gm-${crypto.randomUUID()}`);
    const gm = createServices(gmDb);
    await gm.files.installTemplate(TEMPLATE);
    await services.files.installTemplate(TEMPLATE);
    const campaign = await gm.campaigns.create({
      name: 'Rota',
      templateId: TEMPLATE.id,
      gmName: 'Mestre',
    });
    gmDb.close();
    await gmDb.delete();
    await services.campaigns.join(inviteFor(campaign), 'Ana');
    const sheet = await services.campaigns.createLinkedSheet(campaign.id, 'Tomás Teles');
    if (!sheet.ok) throw new Error(sheet.error.message);
    const { user, stored } = await openSheet({ carreira: 'Piloto' }, sheet.value.id);
    const ship = () => services.ship.get(campaign.id);
    await waitFor(async () => expect((await ship()).mates[0]?.name).toBe('Tomás Teles'));

    const sides = screen.getByRole('tablist', { name: 'Lados da ficha' });
    await user.click(within(sides).getByRole('tab', { name: 'Nave' }));
    expect(await screen.findByText('Nave da campanha.')).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: /^Suporte de vida: funcionando/ }));
    await waitFor(async () => expect(shipValues(await ship()).sis_suporte).toBe('defeito'));
    expect((await stored()).sis_suporte).toBeFalsy();

    // Leva o personagem para a ponte pela planta.
    await user.click(screen.getByRole('button', { name: /^Tomás Teles/ }));
    await user.click(screen.getByRole('button', { name: /^Ponte/ }));
    expect(await screen.findByRole('button', { name: /^Tomás Teles\s*Ponte/ })).toBeInTheDocument();
  });
});
