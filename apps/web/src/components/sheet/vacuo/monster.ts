import type { Creature, CreatureAttack } from '@tabula/domain';

/*
 * As criaturas do Vácuo: gera uma pela ameaça, tipo e papel, e a traduz de e para a criatura do
 * bestiário. As tabelas são da casa, tiradas das criaturas que já vêm no sistema.
 */

export const KIND_IDS = [
  'Gente',
  'Máquinas',
  'Organismos',
  'Predadores',
  'O desconhecido',
] as const;
export type KindId = (typeof KIND_IDS)[number];
export const isKind = (text: string): text is KindId => KIND_IDS.some((one) => one === text);
export const SPEEDS = ['Imóvel', 'Lento', 'Normal', 'Rápido', 'Muito rápido'] as const;
export const SKILLS = ['Mobilidade', 'Observação', 'Resistência', 'Tecnologia', 'Manipulação'];
export const THREATS = [1, 2, 3, 4, 5] as const;
export const THREAT_NAMES = ['Incômodo', 'Perigo', 'Caçador', 'Pesadelo', 'Extinção'] as const;

/** Por ameaça: Vida, Armadura, dados de ataque, dano e dados de perícia. */
const NUMBERS = [
  [3, 0, 6, 1, 7],
  [5, 2, 8, 1, 8],
  [8, 4, 9, 2, 9],
  [12, 7, 11, 3, 10],
  [18, 10, 13, 4, 12],
] as const;
export const ROLES = [
  { id: 'equilibrado', name: 'Equilibrado', text: 'Sem ponto fraco nem forte.' },
  { id: 'espreitador', name: 'Espreitador', text: 'Some, espera e pega quem ficou sozinho.' },
  { id: 'bruto', name: 'Bruto', text: 'Aguenta muito e bate mais, devagar.' },
  { id: 'casca', name: 'Couraçado', text: 'Bala comum não resolve.' },
  { id: 'veloz', name: 'Veloz', text: 'Chega primeiro, mas aguenta pouco.' },
  { id: 'enxame', name: 'Enxame', text: 'Um só não é problema. Nunca é um só.' },
  { id: 'soberano', name: 'Soberano', text: 'Enfrenta a tripulação inteira.' },
] as const;

export interface MonsterAttack {
  id: string;
  name: string;
  /** Quantos dados rola. */
  dice: string;
  damage: string;
  effect: string;
}
export type When = 'passiva' | 'acao' | 'reacao' | 'especial';
export const WHENS: readonly (readonly [When, string])[] = [
  ['passiva', 'Sempre'],
  ['acao', 'Ação'],
  ['reacao', 'Reação'],
  ['especial', 'Especial'],
];
export interface MonsterAbility {
  id: string;
  name: string;
  when: When;
  text: string;
}
export interface Monster {
  threat: number;
  /** Vazio numa criatura que não saiu do gerador. */
  role: string;
  name: string;
  kind: string;
  group: string;
  hp: string;
  armor: string;
  speed: string;
  /** Dados de cada perícia: "10". */
  skills: Record<string, string>;
  attacks: MonsterAttack[];
  abilities: MonsterAbility[];
  weakness: string;
  story: string;
  secret: string;
  /** O que a área de monstros não mostra em campos, para não se perder. */
  source: Creature;
}

const diceOf = (creature: Creature) =>
  creature.attacks.map(({ roll = '' }) => Number(/^(\d+)dBase$/.exec(roll)?.[1] ?? 0));
const statOf = (creature: Creature, label: string) =>
  creature.stats.find((stat) => stat.label === label)?.value ?? '';
/** A ameaça escrita, ou a que os números sugerem. */
export function threatOf(creature: Creature): number {
  const written = Number(statOf(creature, 'Ameaça'));
  if (Number.isInteger(written) && written >= 1 && written <= 5) return written;
  const damage = Math.max(0, ...creature.attacks.map((one) => Number(one.damage) || 0));
  const score =
    creature.hp +
    (Number.parseInt(statOf(creature, 'Armadura'), 10) || 0) +
    Math.max(0, ...diceOf(creature)) +
    damage * 2;
  return score < 14 ? 1 : score < 20 ? 2 : score < 28 ? 3 : score < 36 ? 4 : 5;
}

const SECTION = /^## (Fraqueza|Notas do mestre|Grupo|Papel)\s*\n?([\s\S]*)$/;
export function readMonster(creature: Creature): Monster {
  const sections: Record<string, string> = {};
  const story: string[] = [];
  // Cada "## Título" vai até o próximo.
  for (const part of (creature.text ?? '').split(/\n(?=## )/)) {
    const [, title, body] = SECTION.exec(part.trim()) ?? [];
    if (title) sections[title] = (body ?? '').trim();
    else if (part.trim()) story.push(part.trim());
  }
  const isAttack = (one: CreatureAttack) => !one.type && /^\d+dBase$/.test(one.roll ?? '');
  return {
    threat: threatOf(creature),
    role: ROLES.find(({ name }) => name === sections.Papel)?.id ?? '',
    name: creature.name,
    kind: creature.kind ?? 'O desconhecido',
    group: sections.Grupo ?? '',
    hp: String(creature.hp),
    armor: statOf(creature, 'Armadura'),
    speed: statOf(creature, 'Velocidade') || 'Normal',
    skills: Object.fromEntries(
      SKILLS.map((label) => [label, /^\d+/.exec(statOf(creature, label))?.[0] ?? '']),
    ),
    attacks: creature.attacks.filter(isAttack).map((one) => ({
      id: one.id,
      name: one.name,
      dice: (one.roll ?? '').replace('dBase', ''),
      damage: one.damage ?? '',
      effect: one.notes ?? '',
    })),
    abilities: creature.attacks
      .filter((one) => !isAttack(one))
      .map((one) => ({
        id: one.id,
        name: one.name,
        when: one.type ?? 'passiva',
        text: one.notes ?? '',
      })),
    weakness: sections.Fraqueza ?? '',
    story: story.join('\n\n'),
    secret: sections['Notas do mestre'] ?? '',
    source: creature,
  };
}

const whole = (text: string, max: number) =>
  Math.max(0, Math.min(max, Math.trunc(Number(text)) || 0));
export function writeMonster(monster: Monster): Creature {
  const { source } = monster;
  const known = new Set(['Ameaça', 'Armadura', 'Velocidade', ...SKILLS]);
  const section = (title: string, body: string) =>
    body.trim() ? [`## ${title}\n${body.trim()}`] : [];
  const text = [
    ...(monster.story.trim() ? [monster.story.trim()] : []),
    ...section('Fraqueza', monster.weakness),
    ...section('Papel', ROLES.find(({ id }) => id === monster.role)?.name ?? ''),
    ...section('Grupo', monster.group),
    ...section('Notas do mestre', monster.secret),
  ].join('\n\n');
  const { text: _text, ...rest } = source;
  return {
    ...rest,
    name: monster.name.trim() || 'Criatura sem nome',
    kind: monster.kind,
    hp: Math.max(1, whole(monster.hp, 999)),
    stats: [
      { label: 'Ameaça', value: String(monster.threat) },
      { label: 'Armadura', value: monster.armor.trim() || '0' },
      { label: 'Velocidade', value: monster.speed },
      ...SKILLS.flatMap((label) => {
        const count = whole(monster.skills[label] ?? '', 20);
        return count ? [{ label, value: count === 1 ? '1 dado' : `${count} dados` }] : [];
      }),
      ...source.stats.filter(({ label }) => !known.has(label)),
    ],
    attacks: [
      ...monster.attacks.map((one) => ({
        ...source.attacks.find(({ id }) => id === one.id),
        id: one.id,
        name: one.name.trim() || 'Ataque',
        roll: `${Math.max(1, whole(one.dice, 20))}dBase`,
        damage: one.damage.trim(),
        notes: one.effect.trim(),
      })),
      ...monster.abilities.map((one) => ({
        ...source.attacks.find(({ id }) => id === one.id),
        id: one.id,
        name: one.name.trim() || 'Habilidade',
        type: one.when,
        notes: one.text.trim(),
      })),
    ].map(({ damage, notes, ...one }) => ({
      ...one,
      ...(damage && { damage }),
      ...(notes && { notes }),
    })),
    ...(text && { text }),
  };
}

// ---------- Habilidades prontas ----------

interface Ready {
  id: string;
  name: string;
  when: When;
  kinds?: readonly KindId[];
  roles?: readonly string[];
  text: string;
}
export const READY: readonly Ready[] = [
  {
    id: 'duto',
    name: 'Pelos dutos',
    when: 'passiva',
    kinds: ['Predadores', 'Organismos'],
    roles: ['espreitador'],
    text: 'Passa de uma sala à outra sem abrir porta. O detector avisa um segundo antes.',
  },
  {
    id: 'arrasta',
    name: 'Arrastar',
    when: 'acao',
    kinds: ['Predadores'],
    roles: ['espreitador'],
    text: 'Quem ele feriu sai da cena, se ninguém segurar com Força.',
  },
  {
    id: 'sangue',
    name: 'Sangue que corrói',
    when: 'reacao',
    kinds: ['Predadores', 'Organismos'],
    text: 'Ferido de perto, respinga: 1 de dano em quem bateu, e a arma perde 1 de bônus.',
  },
  {
    id: 'ninhada',
    name: 'Chamar a ninhada',
    when: 'acao',
    kinds: ['Predadores', 'Organismos'],
    roles: ['soberano'],
    text: 'Mais duas crias entram na próxima rodada. Uma vez por cena.',
  },
  {
    id: 'grito',
    name: 'Grito',
    when: 'acao',
    kinds: ['Predadores', 'O desconhecido'],
    text: 'Todos que ouvem ganham 1 de Estresse. Quem já tinha 5 ou mais testa o pânico.',
  },
  {
    id: 'duas',
    name: 'Duas vezes',
    when: 'passiva',
    roles: ['soberano', 'veloz'],
    text: 'Age duas vezes por rodada, com duas cartas de iniciativa.',
  },
  {
    id: 'muitos',
    name: 'Muitos',
    when: 'passiva',
    kinds: ['Organismos'],
    roles: ['enxame'],
    text: 'Arma comum tira só 1 de Vida. Fogo e explosão valem inteiro.',
  },
  {
    id: 'casca',
    name: 'Casca fechada',
    when: 'reacao',
    roles: ['casca'],
    text: 'Rola a Armadura de novo contra um ataque. Depois, a casca racha: −2 de Armadura.',
  },
  {
    id: 'atropela',
    name: 'Atropelar',
    when: 'acao',
    kinds: ['Máquinas'],
    roles: ['bruto'],
    text: 'Atravessa a sala. Quem estava no caminho testa Mobilidade ou leva 1 de dano e cai.',
  },
  {
    id: 'sem-medo',
    name: 'Sem medo',
    when: 'passiva',
    kinds: ['Máquinas'],
    text: 'Não tem Estresse, dor nem sono. O vácuo não faz nada com ele.',
  },
  {
    id: 'rede',
    name: 'Na rede da nave',
    when: 'acao',
    kinds: ['Máquinas'],
    text: 'Tranca uma porta, apaga uma luz ou liga um alarme onde houver fio.',
  },
  {
    id: 'refem',
    name: 'Refém',
    when: 'acao',
    kinds: ['Gente'],
    text: 'Segura alguém na frente: quem erra o tiro acerta o refém.',
  },
  {
    id: 'ordem',
    name: 'Ordem da empresa',
    when: 'passiva',
    kinds: ['Gente', 'Máquinas'],
    text: 'Tem uma missão que não contou. Perto de cumpri-la, rola 2 dados a mais.',
  },
  {
    id: 'esporo',
    name: 'Esporos',
    when: 'passiva',
    kinds: ['Organismos'],
    text: 'Quem respira perto testa Resistência no fim da cena. Se falhar, está infectado.',
  },
  {
    id: 'casulo',
    name: 'Casulo',
    when: 'acao',
    kinds: ['Organismos', 'Predadores'],
    text: 'Prende quem está caído. Sair sozinho leva um turno e um teste de Força.',
  },
  {
    id: 'imita',
    name: 'Imitar',
    when: 'acao',
    kinds: ['O desconhecido'],
    text: 'Usa a voz de alguém da tripulação. Só Observação percebe a diferença.',
  },
  {
    id: 'errado',
    name: 'Não devia existir',
    when: 'passiva',
    kinds: ['O desconhecido'],
    roles: ['soberano'],
    text: 'A primeira vez que alguém o vê inteiro, testa o pânico.',
  },
  {
    id: 'tempo',
    name: 'Tempo torto',
    when: 'reacao',
    kinds: ['O desconhecido'],
    text: 'Uma vez por cena, o último ataque contra ele não aconteceu. Todos se lembram.',
  },
];
export const readyAbility = (readyId: string, id: string): MonsterAbility => {
  const { name, when, text } = READY.find((one) => one.id === readyId) as Ready;
  return { id, name, when, text };
};

// ---------- Gerador ----------

const KINDS: Record<
  KindId,
  {
    /** Nome do ataque e o que mais acontece. */
    attacks: readonly (readonly [string, string])[];
    skills: readonly string[];
    speeds: readonly string[];
    names: readonly string[];
    endings: readonly string[];
    weaknesses: readonly string[];
    stories: readonly string[];
  }
> = {
  Gente: {
    attacks: [
      ['Pistola', ''],
      ['Faca', ''],
      ['Rifle', 'Pode atirar em dois na mesma ação.'],
      ['Coronhada', 'O alvo cai.'],
    ],
    skills: ['Observação', 'Manipulação'],
    speeds: ['Normal'],
    names: ['Capataz', 'Médica', 'Sargento', 'Fiscal', 'Passageiro', 'Piloto', 'Cobradora'],
    endings: ['sem crachá', 'do turno 3', 'da empresa', 'que voltou', 'com febre', 'do porão'],
    weaknesses: [
      'Quer sair vivo. Ofereça uma vaga na nave de fuga.',
      'Tem família na colônia. Pergunte por ela.',
      'Sem munição, vai conversar.',
    ],
    stories: [
      'Assinou um contrato que não leu, e agora leu.',
      'Sabe o que tem no contêiner 9 e não consegue dormir.',
      'Está há onze dias sozinho e fala como se vocês fossem visita.',
    ],
  },
  Máquinas: {
    attacks: [
      ['Pinça', ''],
      ['Solda', 'Queima: 1 de dano por rodada até apagar.'],
      ['Descarga', 'O alvo perde a próxima ação.'],
      ['Prensa', 'Prende. Força para sair.'],
    ],
    skills: ['Tecnologia', 'Observação'],
    speeds: ['Lento', 'Normal', 'Rápido'],
    names: ['Unidade', 'Zelador', 'Sentinela', 'Empilhadeira', 'Enfermeiro', 'Guia'],
    endings: ['7-B', 'sem coleira', 'de manutenção', 'reescrita', 'do convés 4', 'modelo antigo'],
    weaknesses: [
      'O desligamento manual fica nas costas.',
      'Obedece ao cartão do supervisor, vivo ou morto.',
      'Água. Ou um ímã grande.',
    ],
    stories: [
      'Continua o serviço para o qual foi feita. O serviço mudou.',
      'Pede desculpa em seis idiomas enquanto trabalha.',
      'Alguém apagou a última ordem dela, mas não muito bem.',
    ],
  },
  Organismos: {
    attacks: [
      ['Esporo', 'Resistência ou começa a tossir.'],
      ['Cipó', 'Prende. Força para sair.'],
      ['Ferrão', 'Se tirar Vida, o membro dorme.'],
      ['Cobrir', 'Continua até o alvo sair.'],
    ],
    skills: ['Resistência', 'Mobilidade'],
    speeds: ['Imóvel', 'Lento', 'Normal'],
    names: ['Mofo', 'Pólipo', 'Colônia', 'Limo', 'Raiz', 'Enxame', 'Coral'],
    endings: ['do filtro', 'de vidro', 'que respira', 'do reator', 'branco', 'do tanque 2'],
    weaknesses: ['Frio mata. Fogo espalha.', 'Sal. Muito sal.', 'Luz ultravioleta por um minuto.'],
    stories: [
      'Cresceu no ar-condicionado durante seis meses de viagem.',
      'Não é uma criatura. São todas, juntas.',
      'Reage ao som. Alguém descobriu tarde.',
    ],
  },
  Predadores: {
    attacks: [
      ['Garras', ''],
      ['Mordida', 'Não solta: o próximo ataque ganha 2 dados.'],
      ['Cauda', 'O alvo cai.'],
      ['Ferrão da língua', 'Ignora a Armadura.'],
    ],
    skills: ['Mobilidade', 'Observação'],
    speeds: ['Rápido', 'Muito rápido'],
    names: ['Caçador', 'Espreitadora', 'Cria', 'Matilha', 'Mandíbula', 'Vigília', 'Saltadora'],
    endings: ['do duto', 'sem olhos', 'do hangar', 'de casca', 'da mina', 'do escuro'],
    weaknesses: [
      'Não entra onde há fogo aceso.',
      'Segue o som. Jogue algo para longe.',
      'Volta sempre ao ninho, e o ninho tem uma porta só.',
    ],
    stories: [
      'Aprendeu a abrir a porta ontem.',
      'Não come o que mata. Guarda.',
      'Espera alguém ir sozinho buscar a ferramenta.',
    ],
  },
  'O desconhecido': {
    attacks: [
      ['Alcançar', ''],
      ['Olhar', 'Estresse +1.'],
      ['Cantar', 'Atinge todos que ouvem.'],
      ['Atravessar', 'Ignora a Armadura e as paredes.'],
    ],
    skills: ['Observação', 'Manipulação'],
    speeds: ['Imóvel', 'Normal', 'Rápido'],
    names: ['A Coisa', 'O Eco', 'O Sinal', 'A Visita', 'O Passageiro', 'A Forma'],
    endings: [
      'atrás do vidro',
      'na frequência 9',
      'que já esteve aqui',
      'sem sombra',
      'do lado de fora',
      'do sonho de todos',
    ],
    weaknesses: [
      'Só existe enquanto alguém fala dela.',
      'O padrão se repete a cada 19 minutos. Em um deles, dorme.',
      'Não entende mentira.',
    ],
    stories: [
      'O registro de bordo já falava disso. A nave saiu ontem do estaleiro.',
      'Todos sonharam com o mesmo corredor.',
      'Não está na câmera. Está na gravação.',
    ],
  },
};

const kindData = (kind: string) => KINDS[isKind(kind) ? kind : 'O desconhecido'];
const pick = <T>(items: readonly T[], random: () => number): T =>
  items[Math.floor(random() * items.length)] as T;
export const randomName = (kind: string, random = Math.random) => {
  const { names, endings } = kindData(isKind(kind) ? kind : pick(KIND_IDS, random));
  return `${pick(names, random)} ${pick(endings, random)}`;
};

/** Põe os números no lugar para a ameaça e o papel. Nomes e textos escritos à mão ficam. */
export function rebuild(monster: Monster, threat = monster.threat, role = monster.role): Monster {
  const [hp, armor, dice, damage, skill] = NUMBERS[threat - 1] ?? NUMBERS[0];
  const times = { bruto: 1.4, soberano: 1.6, veloz: 0.7, enxame: 0.8 }[role] ?? 1;
  const shell = { casca: 3, veloz: -2, espreitador: -1, enxame: -2 }[role] ?? 0;
  const strong = role === 'bruto' ? 1 : 0;
  const speed = SPEEDS.findIndex((one) => one === monster.speed);
  const quick = role === 'veloz' || role === 'espreitador';
  const own = SKILLS.filter((label) => Number(monster.skills[label]));
  return {
    ...monster,
    threat,
    role: ROLES.some(({ id }) => id === role) ? role : 'equilibrado',
    hp: String(Math.max(1, Math.round(hp * times))),
    armor: String(Math.max(0, armor + shell)),
    speed:
      role === 'veloz' ? 'Muito rápido' : role === 'bruto' && speed > 2 ? 'Normal' : monster.speed,
    skills: Object.fromEntries(
      SKILLS.map((label) => [
        label,
        label === 'Mobilidade' && quick
          ? String(skill + 2)
          : own.includes(label)
            ? String(skill)
            : '',
      ]),
    ),
    attacks: monster.attacks.map((one, index) => ({
      ...one,
      dice: String(Math.max(3, dice - index)),
      damage: String(Math.max(1, damage + strong - index)),
    })),
  };
}

export interface Wish {
  id: string;
  level: number;
  kind: string;
  role: string;
  name: string;
}
export function blankMonster({ id, level, kind, role, name }: Wish): Monster {
  const chosen = isKind(kind) ? kind : 'Predadores';
  return rebuild(
    {
      threat: level,
      role,
      name: name.trim() || 'Criatura nova',
      kind: chosen,
      group: '',
      hp: '1',
      armor: '0',
      speed: 'Normal',
      skills: Object.fromEntries(KINDS[chosen].skills.map((label) => [label, '1'])),
      attacks: [{ id: 'ataque-1', name: 'Golpe', dice: '', damage: '', effect: '' }],
      abilities: [],
      weakness: '',
      story: '',
      secret: '',
      source: { id, name: '', hp: 1, stats: [], attacks: [] },
    },
    level,
    role || 'equilibrado',
  );
}
/** Uma criatura inteira; o que veio vazio é sorteado. */
export function generateMonster(wish: Wish, random = Math.random): Monster {
  const kind = isKind(wish.kind) ? wish.kind : pick(KIND_IDS, random);
  const data = KINDS[kind];
  const role = wish.role || pick(ROLES, random).id;
  const base = blankMonster({ ...wish, kind, role });
  const attacks = data.attacks
    .map((one) => ({ one, order: random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, wish.level < 2 ? 1 : 2)
    .map(({ one: [name, effect] }, index) => ({
      id: `ataque-${index + 1}`,
      name,
      dice: '',
      damage: '',
      effect,
    }));
  const suits = READY.filter(({ roles }) => roles?.includes(role)).map(({ id }) => id);
  const fits = READY.filter(({ kinds }) => kinds?.includes(kind)).map(({ id }) => id);
  const wanted = wish.level < 2 ? 1 : wish.level < 4 ? 2 : 3;
  const chosen = new Set<string>();
  if (suits.length) chosen.add(pick(suits, random));
  for (let left = 40; chosen.size < wanted && left > 0; left--) chosen.add(pick(fits, random));
  return rebuild({
    ...base,
    name: wish.name.trim() || randomName(kind, random),
    speed: role === 'bruto' ? 'Normal' : pick(data.speeds, random),
    attacks,
    abilities: [...chosen].map((id) => readyAbility(id, `habilidade-${id}`)),
    weakness: pick(data.weaknesses, random),
    story: pick(data.stories, random),
  });
}

// ---------- Encontro ----------

const WEIGHTS = [1, 2, 4, 7, 12] as const;
export const weightOf = (threat: number) => WEIGHTS[threat - 1] ?? 1;
/** Até quanto peso por pessoa vale cada nome. */
export const DANGERS = [
  ['Tenso', 0.6],
  ['Perigoso', 1.2],
  ['Mortal', 2.2],
  ['Fujam', Infinity],
] as const;
export const dangerOf = (total: number, players: number) =>
  total <= 0 ? 'Sem perigo' : (DANGERS.find(([, top]) => total / players <= top)?.[0] ?? 'Fujam');
export function drawEncounter<T extends { level: number; kind: string }>(
  pool: readonly T[],
  danger: string,
  players: number,
  random = Math.random,
): { one: T; count: number }[] {
  if (pool.length === 0) return [];
  for (let left = 600; left > 0; left--) {
    const first = pick(pool, random);
    const kin = pool.filter((one) => one !== first && one.kind === first.kind);
    const second = kin.length > 0 && random() < 0.4 ? pick(kin, random) : undefined;
    const many = (one: T) => 1 + Math.floor(random() * (one.level < 3 ? 4 : 1));
    const drawn = [
      { one: first, count: many(first) },
      ...(second ? [{ one: second, count: many(second) }] : []),
    ];
    const total = drawn.reduce((sum, { one, count }) => sum + weightOf(one.level) * count, 0);
    // "Fujam" tem fundo: um só caçador contra a tripulação já basta para mortal.
    if (dangerOf(total, players) === danger && total <= players * 4) return drawn;
  }
  return [];
}
