/* O que a ficha faz sozinha: o turno, sofrer e curar Estresse, e o que as Mazelas mudam. */
import { comPeNoItem, mudaItem, quebrado, semGuarda, tipoDe } from './itens';
import { comPe, contas, deCarne, partesDe, REGIOES, temHabilidade, type Partilha } from './regras';
import { MAZELAS } from './textos';
import type { Destino, Ficha, Zona } from './tipos';
import { recomeca, type Periodo } from './usos';

const nomeDaMazela = (k: string) => MAZELAS.find((cada) => cada.k === k)?.n ?? k;
export const imuneA = (s: Ficha, k: string) => temHabilidade(s, `Cão Velho: ${nomeDaMazela(k)}`);

/** Os PA de uma ação: Sem Fôlego encarece. */
export const custoEmPa = (s: Ficha, pa: number) => (pa ? pa + (s.maz.semfolego ? 1 : 0) : 0);
/** Paga os PA, se a cena é de tensão. `null` se faltam. */
export function paga(s: Ficha, pa: number): Ficha | null {
  if (!s.tensao || !pa) return s;
  const custo = custoEmPa(s, pa);
  return s.pa.c < custo ? null : { ...s, pa: { ...s.pa, c: s.pa.c - custo } };
}

/** Onde dá para sofrer PE: o corpo e o que está carregado. */
export function destinosDe(s: Ficha) {
  const corpo = partesDe(s).map(({ k, nome, curto, c, m }) => ({
    k: k as Destino,
    nome,
    curto,
    c,
    m,
  }));
  const itens = s.inv.flatMap((item, i) =>
    item.eq && item.dm > 0 && !quebrado(item) && !item.em && !item.amparo
      ? [
          {
            k: `item:${i}` as Destino,
            nome: item.n || 'item',
            curto: item.n || 'item',
            c: item.dm - item.dc,
            m: item.dm,
          },
        ]
      : [],
  );
  return { corpo, itens };
}

/** O PE que chega: Carne Fraca dobra o próximo dano. */
export const peQueChega = (s: Ficha, pe: number) => (s.maz.carnefraca ? pe * 2 : pe);
/** Sofre dano numa região ou num equipamento. Gasta a Carne Fraca. */
export function sofre(s: Ficha, k: Destino, pe: number): Ficha {
  if (pe <= 0) return s;
  const chega = peQueChega(s, pe);
  const livre = s.maz.carnefraca ? { ...s, maz: { ...s.maz, carnefraca: false } } : s;
  return k.startsWith('item:')
    ? comPeNoItem(livre, Number(k.slice(5)), chega)
    : comPe(livre, k as Exclude<Destino, `item:${number}`>, chega);
}

/** Tira PE de uma região ou de um equipamento. */
export const alivia = (s: Ficha, k: Destino, pe: number): Ficha =>
  k.startsWith('item:')
    ? comPeNoItem(s, Number(k.slice(5)), -pe)
    : comPe(s, k as Exclude<Destino, `item:${number}`>, -pe);

/** Fome: só alimento cura por inteiro. */
export const quantoCura = (s: Ficha, pe: number, alimento = false) =>
  s.maz.fome && !alimento ? Math.floor(pe / 2) : pe;
/** Um PE de cada vez, sempre de onde há mais. A prótese só entra com Habilidade ou Kit. */
export function curaIgual(s: Ficha, pe: number, naProtese = false): Partilha {
  const resta = Object.fromEntries(
    REGIOES.filter(([k]) => naProtese || deCarne(s, k)).map(([k]) => [k, s.estresse[k].c]),
  );
  const vai: Partilha = {};
  for (let i = 0; i < pe; i++) {
    const [onde] = Object.entries(resta).sort(([, a], [, b]) => b - a);
    if (!onde?.[1]) break;
    const k = onde[0] as keyof Partilha;
    resta[k] -= 1;
    vai[k] = (vai[k] ?? 0) + 1;
  }
  return vai;
}
export const cura = (s: Ficha, vai: Partilha): Ficha =>
  REGIOES.reduce((ficha, [k]) => (vai[k] ? comPe(ficha, k, -(vai[k] ?? 0)) : ficha), s);

export const feridasDe = (s: Ficha) => (s.maz.ferida ? Math.max(1, s.feridas ?? 1) : 0);
/** Uma Ferida a menos. */
export function curaFerida(s: Ficha): Ficha {
  const { feridas: _, ...resto } = s;
  const fica = feridasDe(s) - 1;
  return fica > 0 ? { ...resto, feridas: fica } : { ...resto, maz: { ...s.maz, ferida: false } };
}
/** O PE que as Mazelas causam no fim do turno. */
export const peDoTurno = (s: Ficha) => feridasDe(s) * 3 + (s.maz.pegandofogo ? 2 : 0);

/** O fim do turno: a Sem Reação acaba. O PE das Mazelas vem à parte. */
const acabaTurno = (s: Ficha): Ficha =>
  s.maz.semreacao ? { ...s, maz: { ...s.maz, semreacao: false } } : s;
/** O fim do turno com o PE das Mazelas já nas regiões com mais folga. */
export const acabaTurnoSozinho = (s: Ficha): Ficha =>
  acabaTurno(sofreEm(s, espalha(s, peDoTurno(s))));
/** O começo do turno: os PA voltam, a luz queima e o escudo baixa. */
export function comecaTurno(s: Ficha): Ficha {
  const c = Math.max(0, s.pa.m - (s.maz.pavor ? 3 : 0));
  if (s.pa.c === c && !s.inv.some(({ ac, gu }) => ac || gu)) return s;
  return {
    ...s,
    pa: { ...s.pa, c },
    inv: s.inv.map(semGuarda).map((item) => {
      if (!item.ac) return item;
      const { ac, ...apagada } = item;
      return ac > 1 ? { ...item, ac: ac - 1 } : apagada;
    }),
  };
}
export const proximoTurno = (s: Ficha) => comecaTurno(acabaTurno(s));

/** Outra Cena, um Descanso ou uma Partida: os usos voltam, a luz apaga e o descanso tira a Lentidão. */
export function comecaOutra(s: Ficha, periodo: Periodo): Ficha {
  const { curado: _, ...nova } = recomeca(s, periodo);
  return {
    ...nova,
    pa: { ...nova.pa, c: nova.pa.m },
    maz: periodo === 'Cena' ? nova.maz : { ...nova.maz, lentidao: false },
    inv: nova.inv.map(({ ac: _, ...item }) => semGuarda(item)),
  };
}

/** O que cada teste sofre: de Combate, físico ou os outros. */
export type TipoDeTeste = 'combate' | 'fisico' | 'outro';
const PIORES: Record<string, readonly TipoDeTeste[]> = {
  noescuro: ['combate', 'fisico', 'outro'],
  nochao: ['combate'],
  nausea: ['combate', 'fisico'],
};
/** A dificuldade que vale agora, e as Mazelas que a pioraram. */
export function dificuldade(s: Ficha, teste: TipoDeTeste): { zona: Zona; por: string } {
  const por = Object.entries(PIORES)
    .filter(([k, quais]) => s.maz[k] && quais.includes(teste))
    .map(([k]) => nomeDaMazela(k))
    .join(' e ');
  if (!por) return { zona: s.zona, por };
  return { zona: s.zona === 'reduzida' ? 'normal' : 'aumentada', por };
}

/** Põe as Mazelas. As imunes não entram, e a Ferida empilha. */
export function comMazelas(s: Ficha, quais: readonly string[]): Ficha {
  return quais
    .flatMap((k) => (k === 'pegandofogo' ? [k, 'ferida'] : [k]))
    .filter((k) => !imuneA(s, k))
    .reduce(
      (ficha, k) => ({
        ...ficha,
        ...(k === 'ferida' && ficha.maz.ferida ? { feridas: feridasDe(ficha) + 1 } : {}),
        maz: { ...ficha.maz, [k]: true, ...(k === 'noescuro' ? { pavor: true } : {}) },
      }),
      s,
    );
}
export const semMazela = (s: Ficha, k: string): Ficha =>
  k === 'ferida' ? curaFerida(s) : { ...s, maz: { ...s.maz, [k]: false } };

/** Um PE de cada vez, sempre onde há mais folga. */
export function espalha(s: Ficha, pe: number): Partilha {
  const folga = Object.fromEntries(REGIOES.map(([k]) => [k, s.estresse[k].m - s.estresse[k].c]));
  const vai: Partilha = {};
  for (let i = 0; i < pe; i++) {
    const [onde] = Object.entries(folga).sort(([, a], [, b]) => b - a);
    if (!onde || onde[1] < 1) break;
    const k = onde[0] as keyof Partilha;
    folga[k] -= 1;
    vai[k] = (vai[k] ?? 0) + 1;
  }
  return vai;
}
export const sofreEm = (s: Ficha, vai: Partilha): Ficha =>
  REGIOES.reduce((ficha, [k]) => (vai[k] ? comPe(ficha, k, vai[k] ?? 0) : ficha), s);

/** Quantas Falhas Extremas acabam com uma prótese. */
export const FALHAS_DA_PROTESE = 3;
/** A Falha Extrema de quem arriscou a prótese. Na terceira ela não aguenta mais. */
export function falhaNaRegiao(s: Ficha, k: Destino): Ficha {
  const i = s.inv.findIndex(({ em }) => !!em && em === k);
  if (i < 0) return s;
  const fe = Math.min(FALHAS_DA_PROTESE, (s.inv[i].fe ?? 0) + 1);
  const com = mudaItem(s, i, (item) => ({ ...item, fe }));
  return fe < FALHAS_DA_PROTESE ? com : comPe(com, k as Exclude<Destino, `item:${number}`>, 99);
}

/** O escudo em Prontidão, que recebe o PE no lugar do corpo. */
export const escudoEmGuarda = (s: Ficha) =>
  s.inv.findIndex((item) => item.eq && item.gu && !quebrado(item) && tipoDe(item) === 'escudo');

/** Soma, ou gasta, Coragem. */
export const comCoragem = (s: Ficha, quanto: number): Ficha => ({
  ...s,
  corOv: Math.max(0, contas(s).coragem + quanto),
});

/** Caiu: fica No Chão e Sem Reação. */
export const foraDeAcao = (s: Ficha): Ficha => ({
  ...comMazelas(s, ['nochao', 'semreacao']),
  foa: Math.min(3, s.foa + 1),
});
/** Quanto recupera ao voltar: metade do limite na primeira vez, Fôlego + 1 na segunda. */
export const curaDaVolta = (s: Ficha) => {
  const { total, folego } = contas(s);
  return s.foa === 1 ? Math.floor(total / 2) : s.foa === 2 ? folego + 1 : 0;
};
/** Voltou a si: levanta e cura. */
export const volta = (s: Ficha, vai: Partilha): Ficha => ({
  ...cura(s, vai),
  maz: { ...s.maz, nochao: false, semreacao: false },
});
