import { emTexto, fichaNova, leMesa, type Ficha, type Mesa } from '@tabula/oblivio';
import {
  compileTemplate,
  createSheet,
  TrackerSchema,
  type SheetValues,
  type SystemTemplate,
} from '@tabula/domain';
import { describe, expect, it } from 'vitest';
import template from '../../../../../../packages/templates/community/oblivio.json';
import { SHEET_FIELDS } from '../saved-sheet';
import { SheetMemory } from './memory';
import { changesOf } from './saving';
import { followTracker, trackerOf } from './turn-order';

const compiled = (() => {
  const result = compileTemplate(template as SystemTemplate);
  if (!result.ok) throw new Error(result.error.map((issue) => issue.message).join('\n'));
  return result.value;
})();
const blank = createSheet(compiled, { id: 's', name: 'Ísis', ownerId: 'u', now: 0 }).values;
const isis: Ficha = {
  ...fichaNova(),
  nome: 'Ísis',
  papel: 'quem_cuida',
  carne: 3,
  fuga: 2,
  pa: { c: 3, m: 5 },
};
isis.estresse = { ...isis.estresse, torso: { c: 2, m: 8, stage: 0 } };
const saved = { ...blank, ...changesOf(isis) } as SheetValues;

describe('a folha guardada nos campos do sistema', () => {
  it('todo campo que a folha grava existe no sistema', () => {
    const ids = compiled.template.fields.map(({ id }) => id);
    expect(ids).toEqual(expect.arrayContaining(Object.keys(changesOf(isis) ?? {})));
    expect(ids).toEqual(expect.arrayContaining(SHEET_FIELDS));
  });

  it('volta igual do texto, e os números comuns acompanham', () => {
    expect(new SheetMemory().read(saved, '')).toEqual(isis);
    expect(saved).toMatchObject({
      papel: 'Quem Cuida',
      prontidao: 2,
      estresse: { current: 2 },
      pa: { current: 3, max: 5 },
    });
  });

  it('ficha em branco: sem folha ainda', () => {
    expect(new SheetMemory().read(blank, '')).toBeNull();
  });

  it('os PA mudados pelo Mestre nos campos comuns valem na folha', () => {
    const spent = { ...saved, pa: { current: 0, max: 5 } };
    expect(new SheetMemory().read(spent, '')?.pa.c).toBe(0);
  });

  it('um texto que chegou pela metade não apaga a folha que já estava aberta', () => {
    const memory = new SheetMemory();
    const open = memory.read(saved, '');
    expect(memory.read({ ...saved, folha: '{"app":' }, '')).toBe(open);
  });

  it('não aceita uma ficha que não cabe', () => {
    const photo = `data:image/jpeg;base64,${'x'.repeat(400_000)}`;
    expect(changesOf({ ...isis, aj: { fun: photo } })).toBeNull();
    expect(emTexto(isis)).toContain('"app":"oblivio"');
  });
});

describe('a ordem que os jogadores veem', () => {
  const table: Mesa = leMesa({
    rod: 1,
    vez: 0,
    vis: true,
    ps: [
      { id: 'b', n: 'Rato Cego', pe: 1, lim: 4, pront: 4 },
      { id: 'a', n: 'Ísis', pront: 2, ficha: 'sheet-1' },
    ],
  });
  const sheets = [{ id: 'sheet-1', f: isis }];
  const seats = [{ sheetId: 'sheet-1', userId: 'ana' }];

  it('segue a fila, e a vez do jogador é dele', () => {
    const tracker = trackerOf(table, sheets, seats);
    expect(TrackerSchema.safeParse(tracker).success).toBe(true);
    expect(tracker).toMatchObject({
      phase: 'combate',
      activeId: 'b',
      combatants: [
        { id: 'b', kind: 'npc', initiative: 2, hp: { value: 3, max: 4 } },
        { id: 'sheet-1', kind: 'jogador', userId: 'ana', name: 'Ísis' },
      ],
    });
  });

  it('nada aparece sem o Mestre mostrar', () => {
    expect(trackerOf({ ...table, vis: false }, sheets, seats)).toBeNull();
  });

  it('a cena acompanha quem terminou a própria vez', () => {
    const tracker = trackerOf(table, sheets, seats);
    if (!tracker) throw new Error('sem ordem');
    expect(followTracker(table, tracker, sheets, seats)).toBe(table);
    expect(
      followTracker(table, { ...tracker, activeId: 'sheet-1', round: 2 }, sheets, seats),
    ).toMatchObject({ vez: 1, rod: 2 });
  });
});
