import type { DerivedValues, ListItem, RollResult, SheetValues } from '@tabula/domain';
import { describe, expect, it } from 'vitest';
import {
  BACKDROPS,
  COLORS,
  CUTS,
  GAUGES,
  LETTERS,
  lookOf,
  MONITORS,
  PRESETS,
  TONES,
  type LookField,
} from './look';
import { CAREERS, INJURIES, PANIC, TALENTS, WEAPONS, type Career } from './catalog';
import {
  addSupply,
  applyDamage,
  applyPanic,
  armorDice,
  ATTRIBUTES,
  attributeLimit,
  careerGear,
  causesPanic,
  diceOf,
  drawCharacter,
  healDay,
  injuryItem,
  modifierFromText,
  modifiersOf,
  panicExpression,
  panicOf,
  poolExpression,
  pushCost,
  pushesOf,
  pushExpression,
  rest,
  setCondition,
  shipAir,
  shipImpact,
  skillLimit,
  SKILLS,
  sleep,
  spendSupply,
  successesOf,
  talentItem,
} from './rules';

const derived = (computed: Record<string, number>, vida = 5): DerivedValues => ({
  computed: Object.fromEntries(
    Object.entries(computed).map(([id, value]) => [id, { ok: true as const, value }]),
  ),
  resourceMax: { vida: { ok: true, value: vida } },
});
const item = (values: ListItem['values']): ListItem => ({ id: String(values.nome), values });
const talents = (...names: string[]): SheetValues => ({
  talentos: names.map((name) => item(talentItem(name))),
});
/** Sorteios em ordem, repetindo; o resultado do teste não depende da sorte. */
const sequence = (...values: number[]) => {
  let next = 0;
  return () => values[next++ % values.length] as number;
};
const ids = () => {
  let next = 0;
  return () => `id-${next++}`;
};

describe('teste', () => {
  it('monta os dados comuns, os de Estresse e os sucessos guardados', () => {
    expect(poolExpression(5, 2)).toBe('5dBase+2dEstresse');
    expect(poolExpression(5, 0)).toBe('5dBase');
    expect(poolExpression(0, 1, 2)).toBe('1dEstresse+2');
  });

  it('lê os dados que saíram e separa os de Estresse', () => {
    const term = (id: string, values: number[]) => ({
      kind: 'dados' as const,
      sign: 1 as const,
      count: values.length,
      sides: 6,
      custom: { id, name: id, faces: [] },
      results: values.map((value) => ({ value, dropped: false })),
      subtotal: 0,
    });
    const dice = diceOf({
      expression: '',
      terms: [term('Base', [6, 1]), term('Estresse', [1])],
      total: 1,
    } as RollResult);
    expect(successesOf(dice)).toBe(1);
    expect(causesPanic(dice)).toBe(true);
    // 1 em dado comum não causa pânico.
    expect(causesPanic(dice.slice(0, 2))).toBe(false);
    expect(pushExpression(dice)).toBe('1dBase+2dEstresse+1');
  });

  it('forçar custa Estresse; na segunda vez de "Passar do limite", também Vida', () => {
    const values = {
      ...talents('Passar do limite'),
      vida: { current: 3 },
      estresse: { current: 1 },
    };
    expect(pushesOf(values, 'corpo')).toBe(2);
    expect(pushesOf(values, 'pilotagem')).toBe(1);
    expect(pushesOf({ sintetico: true }, 'corpo')).toBe(0);
    expect(pushCost(values, 'corpo', 0)).toEqual({ estresse: { current: 2 } });
    expect(pushCost(values, 'corpo', 1)).toEqual({
      estresse: { current: 2 },
      vida: { current: 2 },
    });
  });

  it('entende no texto o que muda cada perícia', () => {
    expect(modifierFromText('−2 em Mobilidade', 'mobilidade')).toBe(-2);
    expect(modifierFromText('−2 em Mobilidade', 'corpo')).toBe(0);
    expect(modifierFromText('+1 em Agilidade.', 'pilotagem')).toBe(1);
    expect(modifierFromText('−1 em tudo', 'comando')).toBe(-1);
    expect(modifierFromText('−3 em tudo com essa mão', 'corpo')).toBe(-3);
    expect(modifierFromText('−3 em tudo com essa mão', 'comando')).toBe(0);
  });

  it('a penalidade entra sozinha, o bônus espera quem joga, e o ferimento curado não conta', () => {
    const wound = { nome: 'Perna', efeito: '−2 em Mobilidade' };
    const values: SheetValues = {
      ferimentos: [item(wound)],
      talentos: [item({ nome: 'Leve', descricao: '+2 em Mobilidade' })],
    };
    expect(modifiersOf(values, 'mobilidade')).toEqual([
      { name: 'Perna', value: -2, optional: false },
      { name: 'Leve', value: 2, optional: true },
    ]);
    expect(modifiersOf({ ferimentos: [item({ ...wound, curado: true })] }, 'mobilidade')).toEqual(
      [],
    );
  });
});

describe('pânico', () => {
  it('soma o Estresse, e "Nervos de aço" tira 2', () => {
    expect(panicExpression({ estresse: { current: 4 } })).toBe('1d6+4');
    expect(panicExpression({ ...talents('Nervos de aço'), estresse: { current: 0 } })).toBe(
      '1d6-2',
    );
    expect(panicExpression({})).toBe('1d6');
  });

  it('usa a última linha para totais altos e marca o risco de trauma', () => {
    expect(panicOf(1)).toBe(PANIC[0]);
    expect(panicOf(99)).toBe(PANIC.at(-1));
    const changes = applyPanic({ estresse: { current: 9 } }, 14);
    expect(changes.risco_trauma).toBe(true);
    expect(changes.panico).toBe(panicOf(14).lasts ? panicOf(14).name : undefined);
  });
});

describe('dano, suprimentos e descanso', () => {
  it('a armadura arredonda para cima, e o dano não passa de zero', () => {
    expect(armorDice(derived({ armadura: 5 }), 0.5)).toBe(3);
    expect(armorDice(derived({ armadura: 5 }), 0)).toBe(0);
    expect(applyDamage({ vida: { current: 2 } }, 5, 1)).toEqual({ vida: { current: 0 } });
    expect(applyDamage({ vida: { current: 2 } }, 1, 1)).toEqual({});
  });

  it('a condição só sobe o Estresse quando começa', () => {
    const values = { estresse: { current: 1 } };
    expect(setCondition(values, 'exausto', true)).toEqual({
      exausto: true,
      estresse: { current: 2 },
    });
    expect(setCondition({ ...values, exausto: true }, 'exausto', true)).toEqual({ exausto: true });
    expect(setCondition(values, 'exausto', false)).toEqual({ exausto: false });
  });

  it('ficar sem comida dá fome, e repor tira', () => {
    expect(spendSupply({ comida: 1 }, 'comida', 2)).toMatchObject({ comida: 0, faminto: true });
    expect(spendSupply({ ar: 1 }, 'ar', 1)).toEqual({ ar: 0 });
    expect(addSupply({ comida: 0, faminto: true }, 'comida')).toEqual({
      comida: 1,
      faminto: false,
    });
  });

  it('descansar cura e relaxa, menos com fome, exausto ou caído', () => {
    const hurt: SheetValues = { vida: { current: 2 }, estresse: { current: 3 } };
    const sheet = derived({}, 5);
    expect(rest(hurt, sheet, 2)).toMatchObject({
      vida: { current: 4 },
      estresse: { current: 1 },
    });
    expect(rest({ ...hurt, faminto: true }, sheet, 2)).toEqual({ panico: '', panico_efeito: '' });
    expect(rest({ ...hurt, exausto: true }, sheet, 9)).toMatchObject({ vida: { current: 5 } });
    expect(rest({ ...hurt, exausto: true }, sheet, 9)).not.toHaveProperty('estresse');
    expect(rest({ vida: { current: 0 } }, sheet, 2)).not.toHaveProperty('vida');
    expect(sleep({ ...hurt, exausto: true }, sheet)).toMatchObject({
      exausto: false,
      vida: { current: 5 },
      estresse: { current: 0 },
    });
  });

  it('um dia de cura fecha o ferimento que chega a zero', () => {
    const healed = healDay({
      ferimentos: [item({ nome: 'A', dias: 1 }), item({ nome: 'B', dias: 3 })],
    }).ferimentos as ListItem[];
    expect(healed.map(({ values }) => [values.dias, values.curado])).toEqual([
      [0, true],
      [2, false],
    ]);
  });

  it('acha o ferimento pelos dois dados, e "Casca grossa" tira 1 do primeiro', () => {
    expect(injuryItem({}, 34).nome).toBe(INJURIES.find(({ roll }) => roll === 34)?.name);
    const tough = talents('Casca grossa');
    expect(injuryItem(tough, 34).nome).toBe(INJURIES.find(({ roll }) => roll === 24)?.name);
    expect(injuryItem(tough, 14).nome).toBe(INJURIES.find(({ roll }) => roll === 14)?.name);
  });
});

describe('criação', () => {
  it('todo sorteio respeita os pontos e os limites', () => {
    for (let seed = 0; seed < 60; seed++) {
      const random = sequence(seed / 60, 0.99, 0, 0.37, 0.61, 0.83, 0.12);
      const sheet = drawCharacter({}, ids(), random);
      const career = CAREERS.find(({ name }) => name === sheet.carreira);
      const points = ATTRIBUTES.map(([id]) => Number(sheet[id]));
      expect(points.reduce((sum, value) => sum + value)).toBe(14);
      for (const [id] of ATTRIBUTES) {
        expect(Number(sheet[id])).toBeLessThanOrEqual(attributeLimit(career, id));
        expect(Number(sheet[id])).toBeGreaterThanOrEqual(2);
      }
      expect(SKILLS.reduce((sum, [id]) => sum + Number(sheet[id]), 0)).toBe(10);
      for (const [id] of SKILLS) {
        expect(Number(sheet[id])).toBeLessThanOrEqual(skillLimit(career, id));
      }
    }
  });

  it('todo talento, arma e ferimento citado existe', () => {
    const names = TALENTS.map(([name]) => name);
    for (const career of CAREERS) {
      expect(names).toEqual(expect.arrayContaining([...career.talents]));
    }
    expect(INJURIES).toHaveLength(36);
    expect(new Set(WEAPONS.map(({ name }) => name)).size).toBe(WEAPONS.length);
  });

  it('pegar o equipamento duas vezes não repete nada', () => {
    const career = CAREERS[0] as Career;
    const once = careerGear({}, career, ids(), () => 0);
    expect(careerGear(once, career, ids(), () => 0)).toEqual(once);
    expect((once.equipamento as ListItem[]).filter((gear) => gear.values.vestido)).toHaveLength(1);
  });
});

describe('nave', () => {
  it('o impacto tira casco e pode quebrar alguma coisa', () => {
    const quiet = shipImpact({ nave_casco: 3 }, ids(), () => 0.99);
    expect(quiet).toEqual({ changes: { nave_casco: 2 }, notes: [] });
    const loud = shipImpact({ nave_casco: 1 }, ids(), () => 0);
    expect(loud.changes).toMatchObject({ nave_casco: 0, sis_reator: 'defeito' });
    expect(loud.changes.nave_avarias).toHaveLength(1);
    expect(loud.notes).toHaveLength(3);
  });

  it('o ar cai conforme o suporte de vida', () => {
    const air = (sis_suporte: string, long: boolean) => shipAir({ nave_ar: 5, sis_suporte }, long);
    expect(air('ok', false)).toBe(6);
    expect(air('defeito', false)).toBe(5);
    expect(air('defeito', true)).toBe(4);
    expect(air('desligado', false)).toBe(4);
  });
});

describe('aparência', () => {
  it('cada visual pronto usa opções que existem', () => {
    const options = { fundo: BACKDROPS, monitor: MONITORS, letra: LETTERS } as const;
    const shapes = { tom: TONES, corte: CUTS, marcador: GAUGES } as const;
    for (const { values } of PRESETS) {
      for (const [id, list] of Object.entries({ ...options, ...shapes })) {
        expect(list.map(([value]) => value as string)).toContain(values[id as LookField]);
      }
      expect(COLORS.map(([value]) => value as string)).toContain(values.cor);
    }
  });
  it('uma ficha sem os campos novos fica com a cara de antes', () => {
    expect(lookOf({})).toMatchObject({
      'data-tema': 'cargueiro',
      'data-tom': 'normal',
      'data-corte': 'chanfro',
      'data-marcador': 'octogono',
      style: {},
    });
  });
});
