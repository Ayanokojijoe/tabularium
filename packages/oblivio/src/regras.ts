/* A ficha vazia e as contas dela. */
import { PAPEIS } from './papeis';
import type { Atributo, Equipamento, Ficha, Item, Membro, Regiao } from './tipos';

export const novoId = () => Math.random().toString(36).slice(2, 10);

export const PONTOS_DE_ATRIBUTO = 10;
export const PE_DA_PROTESE = 5;

export const ATRIBUTOS: readonly (readonly [
  chave: Atributo,
  nome: string,
  curto: string,
  cor: string,
  desenho: string,
])[] = [
  ['carne', 'Carne', 'Carne', '#d7463e', 'atr_carne'],
  ['forca', 'Força', 'Força', '#d7418f', 'atr_forca'],
  ['fuga', 'Prontidão', 'Prontidão', '#6a5ad7', 'atr_prontidao'],
  ['determinacao', 'Determinação', 'Determ.', '#e0c24a', 'atr_determinacao'],
  ['mente', 'Mente', 'Mente', '#3fc29a', 'atr_mente'],
];
export const REGIOES: readonly (readonly [chave: Regiao, nome: string, curto: string])[] = [
  ['torso', 'Torso', 'Torso'],
  ['bdir', 'Braço Direito', 'Braço Dir.'],
  ['besq', 'Braço Esquerdo', 'Braço Esq.'],
  ['pdir', 'Perna Direita', 'Perna Dir.'],
  ['pesq', 'Perna Esquerda', 'Perna Esq.'],
];
export const NOME_DA_REGIAO = Object.fromEntries(
  REGIOES.map(([chave, nome]) => [chave, nome]),
) as Record<Regiao, string>;
export const MEMBROS: readonly Membro[] = ['bdir', 'besq', 'pdir', 'pesq'];

export const fichaNova = (): Ficha => ({
  nome: '',
  jogador: '',
  papel: 'quem_age',
  motivacao: '',
  evolucoes: '',
  carne: 0,
  forca: 0,
  fuga: 0,
  determinacao: 0,
  mente: 0,
  protbonus: 0,
  menosreg: '',
  mazoutras: '',
  descricao: '',
  notas: '',
  estresse: {
    torso: { c: 0, m: 0, stage: 0 },
    bdir: { c: 0, m: 0, stage: 0 },
    besq: { c: 0, m: 0, stage: 0 },
    pdir: { c: 0, m: 0, stage: 0 },
    pesq: { c: 0, m: 0, stage: 0 },
  },
  conh: {},
  maz: {},
  fardos: {},
  habsel: {},
  pros: {},
  habil: [],
  inv: [],
  foa: 0,
  zona: 'normal',
  pa: { c: 5, m: 5 },
  corOv: null,
  velOv: null,
  espbonus: 0,
  portrait: '',
  tema: '',
  acc: '',
  aj: {},
});

export const papelDe = (chave: string) => PAPEIS.find(({ k }) => k === chave) ?? PAPEIS[0];
const metade = (valor: number) => Math.floor(valor / 2);

export function contas(s: Ficha) {
  const papel = papelDe(s.papel);
  const coragem = metade(s.determinacao + s.mente);
  const velocidade = metade(s.fuga + s.determinacao);
  const regioes = REGIOES.map(([k]) => s.estresse[k]);
  return {
    papel,
    folego: metade(s.carne + s.determinacao),
    dor: metade(s.forca + s.fuga),
    protecao: metade(s.carne + s.fuga) + s.protbonus,
    /** O valor da conta e o que está valendo. */
    coragemBase: coragem,
    coragem: s.corOv ?? coragem,
    velocidadeBase: velocidade,
    velocidade: s.velOv ?? velocidade,
    pontos: s.carne + s.forca + s.fuga + s.determinacao + s.mente,
    limite: papel.lim + Math.max(s.carne, s.determinacao),
    distribuido: regioes.reduce((soma, { m }) => soma + m, 0),
    pe: regioes.reduce((soma, { c }) => soma + c, 0),
    especialidades: 3 + metade(s.mente) + s.espbonus,
    espacos: 5 + Math.max(s.carne, s.forca),
    usados: s.inv.reduce((soma, item) => soma + (item.eq ? 0 : item.t), 0),
  };
}
export type Contas = ReturnType<typeof contas>;

/** Sem o membro, e sem prótese no lugar. */
export const perdeu = (s: Ficha, k: Regiao) => k !== 'torso' && s.estresse[k].stage > 0;
/** Perdeu um membro, ou uma região chegou ao limite: o X no retrato. */
export const caido = (s: Ficha) =>
  REGIOES.some(
    ([k]) => perdeu(s, k) || (s.estresse[k].m > 0 && s.estresse[k].c >= s.estresse[k].m),
  );

/** Soma PE numa região (ou tira, se for negativo), sem passar do limite dela. */
export const comPe = (s: Ficha, k: Regiao, quanto: number): Ficha => {
  const regiao = s.estresse[k];
  const c = Math.max(0, Math.min(regiao.m, regiao.c + quanto));
  return c === regiao.c ? s : { ...s, estresse: { ...s.estresse, [k]: { ...regiao, c } } };
};
export const comLimite = (s: Ficha, k: Regiao, quanto: number): Ficha => {
  const teto = k !== 'torso' && s.pros[k] ? PE_DA_PROTESE : 99;
  const m = Math.max(0, Math.min(teto, quanto));
  const regiao = s.estresse[k];
  return { ...s, estresse: { ...s.estresse, [k]: { ...regiao, m, c: Math.min(regiao.c, m) } } };
};
export const semPe = (s: Ficha): Ficha =>
  REGIOES.reduce((ficha, [k]) => comPe(ficha, k, -ficha.estresse[k].c), s);

/** Divide o limite pelas regiões que a Persona tem; o que sobra vai para o torso. */
export function divideLimite(s: Ficha): Ficha {
  const tem = REGIOES.map(([k]) => k).filter((k) => !perdeu(s, k));
  const { limite } = contas(s);
  const cada = Math.floor(limite / tem.length);
  return tem.reduce(
    (ficha, k) => comLimite(ficha, k, k === 'torso' ? limite - cada * (tem.length - 1) : cada),
    s,
  );
}

export const comProtese = (s: Ficha, k: Membro, nome: string): Ficha => ({
  ...s,
  pros: { ...s.pros, [k]: nome },
  estresse: {
    ...s.estresse,
    [k]: { c: Math.min(PE_DA_PROTESE, s.estresse[k].c), m: PE_DA_PROTESE, stage: 0 },
  },
});

/** Sem a prótese, volta a faltar o membro. */
export const semProtese = (s: Ficha, k: Membro): Ficha => ({
  ...s,
  pros: { ...s.pros, [k]: undefined },
  estresse: { ...s.estresse, [k]: { ...s.estresse[k], stage: 1 } },
});

export const itemNovo = (item: Partial<Item> = {}): Item => ({
  n: '',
  t: 1,
  eq: false,
  ef: '',
  img: '',
  dm: 0,
  dc: 0,
  pros: false,
  ...item,
});
/** Do catálogo para a mochila: a durabilidade é o "Estr" dele. */
export const doCatalogo = (item: Equipamento): Item => {
  const dm = Number(/Estr\s*(\d+)/i.exec(item.st)?.[1] ?? 0);
  return itemNovo({
    n: item.n,
    t: item.esp,
    ef: `${item.st} · ${item.ef}`,
    img: item.img,
    dm,
    dc: dm,
    pros: item.n === 'Prótese',
  });
};
export const quebrado = (item: Item) => item.dm > 0 && item.dc <= 0;
/** Os dados de PE que o texto de uma arma diz. */
export const danoDoItem = (item: Item) => /(\d*d\d+(?:\+\d+)?) PE/i.exec(item.ef)?.[1] ?? '';
/** As armas à mão: carregadas e inteiras. */
export const armasDe = ({ inv }: Ficha) =>
  inv.filter((item) => item.eq && !quebrado(item) && danoDoItem(item));
/** O alcance que o texto de uma arma diz. */
export const alcanceDoItem = (item: Item) => /Alc ([\d/]+)/i.exec(item.ef)?.[1] ?? '1';
