import type {
  DerivedValues,
  FieldValue,
  ListItem,
  ResourceValue,
  RollResult,
  SheetValues,
} from '@tabula/domain';
import {
  ATTRIBUTES,
  BREAKDOWNS,
  CAREERS,
  FIRST_NAMES,
  GEAR,
  INJURIES,
  KEEPSAKES,
  LAST_NAMES,
  LOOKS,
  MANNERS,
  ORIGINS,
  PANIC,
  SHIP_SYSTEMS,
  SKILLS,
  TALENTS,
  TRAUMAS,
  WEAPONS,
  type AttributeId,
  type Career,
  type PanicResult,
  type ShipModel,
  type SkillId,
} from './catalog';

export { ATTRIBUTES, SKILLS, type AttributeId, type SkillId };

export const VACUO_TEMPLATE_ID = 'vacuo-yze-fan';

export const CONDITIONS = [
  ['faminto', 'Faminto', 'Não cura nem relaxa'],
  ['desidratado', 'Desidratado', 'Não cura nem relaxa'],
  ['exausto', 'Exausto', 'Não relaxa'],
  ['congelando', 'Congelando', 'Não cura nem relaxa'],
] as const;
export type ConditionId = (typeof CONDITIONS)[number][0];

/** Suprimento, nome, o que acontece quando acaba e a condição que isso causa. */
export const SUPPLIES = [
  ['ar', 'Ar', 'Sem ar: Resistência a cada rodada, ou 1 de dano.', null],
  ['energia', 'Energia', 'Tudo que liga na sua mochila apaga.', null],
  ['comida', 'Comida', 'Você fica faminto.', 'faminto'],
  ['agua', 'Água', 'Você fica desidratado.', 'desidratado'],
] as const;
export type SupplyId = (typeof SUPPLIES)[number][0];

export const DIFFICULTIES = [
  [3, 'Trivial'],
  [2, 'Simples'],
  [1, 'Fácil'],
  [0, 'Comum'],
  [-1, 'Exigente'],
  [-2, 'Difícil'],
  [-3, 'Quase impossível'],
] as const;

export const attributeName = (id: AttributeId): string =>
  ATTRIBUTES.find(([attribute]) => attribute === id)?.[1] ?? '';
export const skillName = (id: SkillId): string => SKILLS.find(([skill]) => skill === id)?.[1] ?? '';
export const attributeOf = (id: SkillId): AttributeId =>
  SKILLS.find(([skill]) => skill === id)?.[2] ?? 'per';
export const talentText = (name: string): string =>
  TALENTS.find(([talent]) => talent === name)?.[1] ?? '';

// ---------- Leitura da ficha ----------

/** Mudanças na ficha, campo a campo. */
export type Changes = Record<string, FieldValue>;

export const textOf = (values: SheetValues, id: string): string => {
  const value = values[id];
  return typeof value === 'string' ? value : '';
};
export const numberOf = (values: SheetValues, id: string, fallback = 0): number => {
  const value = values[id];
  return typeof value === 'number' ? value : fallback;
};
export const listOf = (values: SheetValues, id: string): ListItem[] => {
  const value = values[id];
  return Array.isArray(value) ? (value as ListItem[]) : [];
};
export const computedOf = (derived: DerivedValues, id: string): number => {
  const result = derived.computed[id];
  return result?.ok ? result.value : 0;
};
export const itemText = (item: ListItem, id: string): string => {
  const value = item.values[id];
  return typeof value === 'string' ? value : '';
};
export const itemNumber = (item: ListItem, id: string, fallback = 0): number => {
  const value = item.values[id];
  return typeof value === 'number' ? value : fallback;
};

export const currentOf = (values: SheetValues, id: string): number => {
  const value = values[id];
  return value && typeof value === 'object' && 'current' in value
    ? (value as ResourceValue).current
    : 0;
};
const withCurrent = (values: SheetValues, id: string, current: number): ResourceValue => {
  const value = values[id];
  return {
    ...(value && typeof value === 'object' && 'current' in value ? (value as ResourceValue) : {}),
    current,
  };
};

export const isSynthetic = (values: SheetValues): boolean => values.sintetico === true;
export const stressOf = (values: SheetValues): number =>
  isSynthetic(values) ? 0 : currentOf(values, 'estresse');
export const maxLifeOf = (derived: DerivedValues): number => {
  const max = derived.resourceMax.vida;
  return max?.ok ? max.value : 0;
};
export const hasTalent = (values: SheetValues, name: string): boolean =>
  listOf(values, 'talentos').some((item) => itemText(item, 'nome') === name);

/** O Estresse depois de somar ou tirar; quem é sintético não tem. */
export const stressChange = (values: SheetValues, amount: number): Changes =>
  isSynthetic(values)
    ? {}
    : {
        estresse: withCurrent(
          values,
          'estresse',
          clamp(currentOf(values, 'estresse') + amount, 0, 10),
        ),
      };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

// ---------- Teste ----------

export interface Modifier {
  name: string;
  value: number;
  /** Vale só quando quem joga diz que sim (talento, item); a penalidade entra sempre. */
  optional: boolean;
}

const HAND_SKILLS: readonly SkillId[] = [
  'corpo',
  'distancia',
  'maquinario',
  'tecnologia',
  'medicina',
];

/**
 * Quanto um texto muda uma perícia: "−2 em Mobilidade", "+1 em Agilidade", "−2 em tudo". Assim
 * um ferimento ou item escrito à mão já entra no teste.
 */
export function modifierFromText(text: string, skill: SkillId): number {
  const own = skillName(skill);
  const attribute = attributeName(attributeOf(skill));
  let total = 0;
  for (const [, sign, amount, where = ''] of text.matchAll(/([+−-])(\d+) em ([^.;,]+)/g)) {
    const hand = where.includes('mão');
    const named =
      SKILLS.some(([, name]) => where.includes(name)) ||
      ATTRIBUTES.some(([, name]) => where.includes(name));
    const applies =
      where.includes(own) ||
      where.includes(attribute) ||
      (hand && HAND_SKILLS.includes(skill)) ||
      (/^tudo\b/.test(where) && !named && !hand);
    if (applies) total += (sign === '+' ? 1 : -1) * Number(amount);
  }
  return total;
}

/** O que na ficha muda um teste desta perícia. */
export function modifiersOf(values: SheetValues, skill: SkillId): Modifier[] {
  const found: Modifier[] = [];
  const add = (name: string, text: string, optional: boolean) => {
    const value = modifierFromText(text, skill);
    if (optional ? value > 0 : value < 0) found.push({ name, value, optional });
  };
  for (const injury of listOf(values, 'ferimentos')) {
    if (injury.values.curado !== true)
      add(itemText(injury, 'nome'), itemText(injury, 'efeito'), false);
  }
  if (textOf(values, 'panico')) {
    add(textOf(values, 'panico'), textOf(values, 'panico_efeito'), false);
  }
  const gear = listOf(values, 'equipamento');
  for (const item of gear) {
    if (item.values.vestido === true)
      add(itemText(item, 'nome'), itemText(item, 'descricao'), false);
  }
  for (const item of [...listOf(values, 'talentos'), ...gear]) {
    add(itemText(item, 'nome'), itemText(item, 'descricao'), true);
  }
  return found;
}

/** Os dados de um teste. `kept`: sucessos que ficaram na mesa ao forçar. */
export function poolExpression(base: number, stress: number, kept = 0): string {
  return [
    ...(base > 0 ? [`${base}dBase`] : []),
    ...(stress > 0 ? [`${stress}dEstresse`] : []),
    ...(kept > 0 ? [String(kept)] : []),
  ].join('+');
}

export interface PoolDie {
  face: number;
  stress: boolean;
}

/** Os dados que saíram, na ordem, e quais são de Estresse. */
export function diceOf(result: RollResult): PoolDie[] {
  return result.terms.flatMap((term) =>
    term.kind === 'dados'
      ? term.results.map(({ value }) => ({ face: value, stress: term.custom?.id === 'Estresse' }))
      : [],
  );
}

export const successesOf = (dice: readonly PoolDie[]): number =>
  dice.filter(({ face }) => face === 6).length;
export const causesPanic = (dice: readonly PoolDie[]): boolean =>
  dice.some(({ face, stress }) => stress && face === 1);

/** Quantas vezes este teste pode ser forçado. */
export function pushesOf(values: SheetValues, skill: SkillId | null): number {
  if (isSynthetic(values)) return 0;
  if (!skill) return 1;
  const twice =
    (attributeOf(skill) === 'for' && hasTalent(values, 'Passar do limite')) ||
    (skill === 'pilotagem' && hasTalent(values, 'Imprudente')) ||
    (skill === 'medicina' && hasTalent(values, 'Compaixão'));
  return twice ? 2 : 1;
}

/** Forçar: os 6 ficam, o resto rola de novo com um dado de Estresse a mais. */
export function pushExpression(dice: readonly PoolDie[]): string {
  const again = dice.filter(({ face }) => face !== 6);
  const stress = again.filter((die) => die.stress).length;
  return poolExpression(again.length - stress, stress + 1, successesOf(dice));
}

/** O que forçar custa: 1 de Estresse, e 1 de Vida na segunda vez de "Passar do limite". */
export function pushCost(values: SheetValues, skill: SkillId | null, pushed: number): Changes {
  const costsLife =
    pushed === 1 &&
    skill !== null &&
    attributeOf(skill) === 'for' &&
    hasTalent(values, 'Passar do limite');
  return {
    ...stressChange(values, 1),
    ...(costsLife && {
      vida: withCurrent(values, 'vida', Math.max(0, currentOf(values, 'vida') - 1)),
    }),
  };
}

// ---------- Pânico ----------

export const panicOf = (total: number): PanicResult =>
  PANIC.findLast(({ from }) => total >= from) ?? (PANIC[0] as PanicResult);
export const panicFails = (total: number): boolean => total >= 10;
export const panicBonus = (values: SheetValues): number =>
  stressOf(values) - (hasTalent(values, 'Nervos de aço') ? 2 : 0);
export const panicExpression = (values: SheetValues): string => {
  const bonus = panicBonus(values);
  return bonus === 0 ? '1d6' : `1d6${bonus > 0 ? '+' : '-'}${Math.abs(bonus)}`;
};
export function applyPanic(values: SheetValues, total: number): Changes {
  const result = panicOf(total);
  return {
    ...stressChange(values, result.stress),
    ...(result.lasts && { panico: result.name, panico_efeito: result.text }),
    ...(total >= 13 && { risco_trauma: true }),
  };
}
export const calm = (): Changes => ({ panico: '', panico_efeito: '' });

// ---------- Dano, condições e suprimentos ----------

/** Quantos dados a armadura rola: dobra contra arma fraca, cai à metade se a arma fura. */
export const armorDice = (derived: DerivedValues, factor: number): number =>
  Math.min(100, Math.ceil(computedOf(derived, 'armadura') * factor));

export function applyDamage(values: SheetValues, damage: number, blocked: number): Changes {
  const taken = Math.max(0, damage - blocked);
  return taken === 0
    ? {}
    : { vida: withCurrent(values, 'vida', Math.max(0, currentOf(values, 'vida') - taken)) };
}

/** Entrar numa condição sobe 1 de Estresse; sair dela, não muda nada. */
export const setCondition = (values: SheetValues, id: ConditionId, on: boolean): Changes => ({
  [id]: on,
  ...(on && values[id] !== true && stressChange(values, 1)),
});

const canHeal = (values: SheetValues) =>
  values.faminto !== true && values.desidratado !== true && values.congelando !== true;
export const canRelax = (values: SheetValues): boolean =>
  canHeal(values) && values.exausto !== true && !isSynthetic(values);

export const supplyExpression = (amount: number): string => `${Math.min(6, amount)}dSuprimento`;

/** Tira o que foi gasto; se a comida ou a água acaba, vem a condição. */
export function spendSupply(values: SheetValues, id: SupplyId, spent: number): Changes {
  const left = Math.max(0, numberOf(values, id) - spent);
  const condition = SUPPLIES.find(([supply]) => supply === id)?.[3];
  return {
    [id]: left,
    ...(left === 0 && condition && setCondition(values, condition, true)),
  };
}

/** Repor comida ou água tira a condição. */
export function addSupply(values: SheetValues, id: SupplyId): Changes {
  const condition = SUPPLIES.find(([supply]) => supply === id)?.[3];
  return {
    [id]: Math.min(20, numberOf(values, id) + 1),
    ...(condition && values[condition] === true && { [condition]: false }),
  };
}

/** Radiação sobe 1 e rola um dado por ponto que já tem; cada 6 é 1 de dano. */
export const radiationDice = (values: SheetValues, points: number): number =>
  Math.max(0, points - (hasTalent(values, 'Resistente à radiação') ? 1 : 0));

// ---------- Descanso ----------

/** Turnos num lugar seguro: cada um devolve 1 de Vida e tira 1 de Estresse. */
export function rest(values: SheetValues, derived: DerivedValues, turns: number): Changes {
  const life = currentOf(values, 'vida');
  return {
    // Quem está caído precisa de Ajuda Médica primeiro.
    ...(canHeal(values) &&
      life > 0 && {
        vida: withCurrent(
          values,
          'vida',
          Math.max(life, Math.min(maxLifeOf(derived), life + turns)),
        ),
      }),
    ...(canRelax(values) && stressChange(values, -turns)),
    ...calm(),
  };
}

/** Um turno longo de sono: tira a exaustão e recupera o que der. */
export const sleep = (values: SheetValues, derived: DerivedValues): Changes => ({
  exausto: false,
  ...rest({ ...values, exausto: false }, derived, 30),
});

/** Um dia de cura nos ferimentos: o que chega a zero fica curado. */
export const healDay = (values: SheetValues): Changes => ({
  ferimentos: listOf(values, 'ferimentos').map((item) => {
    const days = itemNumber(item, 'dias');
    return item.values.curado === true || days <= 0
      ? item
      : { ...item, values: { ...item.values, dias: days - 1, curado: days === 1 } };
  }),
});

// ---------- Criação ----------

export type Random = () => number;
const pick = <T>(random: Random, options: readonly T[]): T =>
  options[Math.min(options.length - 1, Math.floor(random() * options.length))] as T;

export const ATTRIBUTE_POINTS = 14;
export const SKILL_POINTS = 10;
/** Ninguém mexeu na ficha ainda: sem carreira, sem nada nas listas e com os atributos iguais. */
export const isBlank = (values: SheetValues): boolean =>
  !textOf(values, 'carreira') &&
  ['talentos', 'armas', 'equipamento'].every((id) => listOf(values, id).length === 0) &&
  SKILLS.every(([id]) => numberOf(values, id) === 0) &&
  new Set(ATTRIBUTES.map(([id]) => numberOf(values, id, 3))).size === 1;

export const careerOf = (values: SheetValues): Career | undefined =>
  CAREERS.find(({ name }) => name === textOf(values, 'carreira'));
/** Na criação, 5 só no atributo da carreira. */
export const attributeLimit = (career: Career | undefined, id: AttributeId): number =>
  career?.attribute === id ? 5 : 4;
/** Na criação, até 3 nas perícias da carreira e 1 nas outras. */
export const skillLimit = (career: Career | undefined, id: SkillId): number =>
  career?.skills.includes(id) ? 3 : 1;

export const weaponItem = (name: string): ListItem['values'] | null => {
  const weapon = WEAPONS.find((option) => option.name === name);
  return weapon
    ? {
        nome: weapon.name,
        pericia: weapon.skill,
        bonus: weapon.bonus,
        dano: weapon.damage,
        alcance: weapon.range,
        peso: weapon.weight,
        usa_municao: weapon.reloads > 0,
        recargas: weapon.reloads,
        automatica: weapon.automatic,
        vazia: false,
        descricao: weapon.text,
      }
    : null;
};
export const gearItem = (name: string): ListItem['values'] => {
  const gear = GEAR.find((option) => option.name === name);
  return {
    nome: name,
    peso: gear?.weight ?? 0,
    qtd: 1,
    armadura: gear?.armor ?? 0,
    vestido: false,
    descricao: gear?.text ?? '',
  };
};
/** Durão dá Vida e Mula de carga, carga; as contas da ficha leem isso do próprio talento. */
export const talentItem = (name: string): ListItem['values'] => ({
  nome: name,
  descricao: talentText(name),
  vida: name === 'Durão' ? 2 : 0,
  carga: name === 'Mula de carga' ? 2 : 0,
});

/** Junta o equipamento da carreira ao que já há, sem repetir, e veste a primeira armadura. */
export function careerGear(
  values: SheetValues,
  career: Career,
  newId: () => string,
  random: Random,
): Changes {
  const weapons = listOf(values, 'armas');
  const gear = listOf(values, 'equipamento');
  const has = (list: ListItem[], name: string) =>
    list.some((item) => itemText(item, 'nome') === name);
  const newWeapons: ListItem[] = [];
  const newGear: ListItem[] = [];
  let dressed = gear.some((item) => item.values.vestido === true);
  for (const name of career.gear) {
    const weapon = weaponItem(name);
    if (weapon) {
      if (!has(weapons, name)) newWeapons.push({ id: newId(), values: weapon });
    } else if (!has(gear, name)) {
      const item = gearItem(name);
      if (!dressed && Number(item.armadura) > 0) {
        item.vestido = true;
        dressed = true;
      }
      newGear.push({ id: newId(), values: item });
    }
  }
  return {
    armas: [...weapons, ...newWeapons],
    equipamento: [...gear, ...newGear],
    dinheiro: numberOf(values, 'dinheiro') || career.money * 10 * (1 + Math.floor(random() * 6)),
  };
}

export function drawAttributes(career: Career | undefined, random: Random): Changes {
  const points: Record<AttributeId, number> = { for: 2, agi: 2, per: 2, emp: 2 };
  if (career) points[career.attribute] = 4;
  let left = ATTRIBUTE_POINTS - Object.values(points).reduce((sum, value) => sum + value, 0);
  while (left > 0) {
    const open = ATTRIBUTES.map(([id]) => id).filter(
      (id) => points[id] < attributeLimit(career, id),
    );
    points[pick(random, open)]++;
    left--;
  }
  return points;
}

export function drawSkills(career: Career | undefined, random: Random): Changes {
  const points = Object.fromEntries(SKILLS.map(([id]) => [id, 0])) as Record<SkillId, number>;
  let left = SKILL_POINTS;
  for (const id of career?.skills ?? []) {
    points[id] = pick(random, [2, 2, 3]);
    left -= points[id];
  }
  while (left > 0) {
    const open = SKILLS.map(([id]) => id).filter((id) => points[id] < 1);
    if (open.length === 0) break;
    points[pick(random, open)]++;
    left--;
  }
  return points;
}

export const drawName = (random: Random): string =>
  `${pick(random, FIRST_NAMES)} ${pick(random, LAST_NAMES)}`;

/** Quem é: preenche só o que ainda está em branco. */
export const drawIdentity = (values: SheetValues, random: Random): Changes =>
  Object.fromEntries(
    (
      [
        ['aparencia', LOOKS],
        ['personalidade', MANNERS],
        ['especial', KEEPSAKES],
        ['origem', ORIGINS],
      ] as const
    )
      .filter(([id]) => !textOf(values, id))
      .map(([id, options]) => [id, pick(random, options)]),
  );

/** Um personagem inteiro, sorteado dentro das regras de criação. */
export function drawCharacter(values: SheetValues, newId: () => string, random: Random): Changes {
  const career = pick(random, CAREERS);
  const attributes = drawAttributes(career, random);
  const talent = pick(random, career.talents);
  return {
    ...drawIdentity({}, random),
    sintetico: false,
    carreira: career.name,
    ...attributes,
    ...drawSkills(career, random),
    talentos: [{ id: newId(), values: talentItem(talent) }],
    meta: pick(random, career.goals),
    camarada: textOf(values, 'camarada') || drawName(random),
    rival: textOf(values, 'rival') || drawName(random),
    ferimentos: [],
    traumas: [],
    ...calm(),
    risco_trauma: false,
    ...Object.fromEntries(CONDITIONS.map(([id]) => [id, false])),
    ...careerGear({}, career, newId, random),
    ar: 0,
    energia: 5,
    comida: 2,
    agua: 3,
    vida: { current: Number(attributes.for) },
    estresse: { current: 0 },
    radiacao: { current: 0 },
  };
}

// ---------- Ferimento ----------

export const injuryExpression = '1dDezena+1d6';

/** O ferimento da tabela. "Casca grossa" tira 1 do primeiro dado, no mínimo 1. */
export function injuryItem(values: SheetValues, roll: number): ListItem['values'] {
  const tens = Math.floor((roll - 1) / 10);
  const shown = hasTalent(values, 'Casca grossa') ? roll - (tens > 1 ? 10 : 0) : roll;
  const injury = INJURIES.find((option) => option.roll === shown);
  return {
    nome: injury?.name ?? '',
    efeito: injury?.text ?? '',
    mata: injury?.kills ?? '',
    dias: injury?.days ?? 0,
    curado: false,
  };
}

export function traumaItem(random: Random): ListItem['values'] {
  const [nome, gatilho, efeito] = pick(random, TRAUMAS);
  return { nome, gatilho, efeito };
}

// ---------- Nave ----------

export const SHIP_ROOMS = [
  'Cápsulas de sono',
  'Enfermaria',
  'Laboratório',
  'Oficina',
  'Arsenal',
  'Hangar',
  'Bote de fuga',
  'Porão de carga',
  'Cozinha',
  'Cela',
  'Terminal do computador',
  'Guincho',
] as const;

const SYSTEM_STATES = ['ok', 'defeito', 'desligado'] as const;
export const SYSTEM_LABELS = ['Funcionando', 'Com defeito', 'Desligado'] as const;
/** 0 funcionando, 1 com defeito, 2 desligado. */
export const systemState = (values: SheetValues, id: string): number =>
  Math.max(0, (SYSTEM_STATES as readonly string[]).indexOf(textOf(values, id)));
export const setSystem = (id: string, state: number): Changes => ({
  [id]: SYSTEM_STATES[clamp(state, 0, 2)] ?? 'ok',
});

export function breakdownItem(values: SheetValues, random: Random): ListItem['values'] {
  const active = listOf(values, 'nave_avarias')
    .filter((item) => item.values.consertada !== true)
    .map((item) => itemText(item, 'nome'));
  const free = BREAKDOWNS.filter(([name]) => !active.includes(name));
  const [nome, efeito] = pick(random, free.length > 0 ? free : BREAKDOWNS);
  return { nome, efeito, consertada: false };
}

/** Um impacto tira 1 do casco e pode causar uma avaria e estragar um sistema. */
export function shipImpact(
  values: SheetValues,
  newId: () => string,
  random: Random,
): { changes: Changes; notes: string[] } {
  const hull = Math.max(0, numberOf(values, 'nave_casco', 5) - 1);
  const changes: Changes = { nave_casco: hull };
  const notes: string[] = hull === 0 ? ['O casco abriu'] : [];
  if (random() < 0.6) {
    const item = breakdownItem(values, random);
    changes.nave_avarias = [...listOf(values, 'nave_avarias'), { id: newId(), values: item }];
    notes.push(`Avaria: ${String(item.nome).toLowerCase()}`);
  }
  const working = SHIP_SYSTEMS.filter(([id]) => systemState(values, id) < 2);
  if (working.length > 0 && random() < 0.5) {
    const [id, name] = pick(random, working);
    const state = systemState(values, id) + 1;
    Object.assign(changes, setSystem(id, state));
    notes.push(`${name}: ${SYSTEM_LABELS[state]?.toLowerCase()}`);
  }
  return { changes, notes };
}

/** O ar da nave num turno: cai se o suporte de vida falha, e volta se ele funciona. */
export function shipAir(values: SheetValues, long: boolean): number {
  const support = systemState(values, 'sis_suporte');
  const lost = support === 2 || (support === 1 && long) ? 1 : support > 0 ? 0 : -1;
  return clamp(numberOf(values, 'nave_ar', 10) - lost, 0, 10);
}

export const shipFromModel = (model: ShipModel, newId: () => string): Changes => ({
  nave_modelo: model.name,
  nave_casco: model.hull,
  nave_casco_max: model.hull,
  nave_blindagem: model.armor,
  nave_motor: model.engine,
  nave_sensor: model.sensor,
  nave_capsulas: model.pods,
  nave_combustivel: model.fuel,
  nave_tamanho: model.size,
  nave_carga: model.cargo,
  nave_computador: model.computer,
  nave_comodos: model.rooms.map((nome) => ({ id: newId(), values: { nome, estado: 'normal' } })),
});
