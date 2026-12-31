/* Estado da ficha e contas. */
import {
  ABS,
  ARMAS,
  CAMS,
  CODS,
  CUSTO,
  DEFS,
  INDS,
  ESTILOS,
  FAMA,
  GRNV,
  NAVS,
  PATS,
  PATV,
  PERS,
  PROFS,
  RACAS,
  XPS,
  type Ab,
  type Aw,
  FEITOS,
  UNID,
  FMAR,
  JUST,
} from './dados';
import { HEAVY, type Tc, type Tf } from './fruta';
import { TECS, type TL } from './tecs';
import type { Tm } from './temas';
import { SUB } from './banco3';
import { RAC2 } from './banco1';
export const uid = () => Math.random().toString(36).slice(2, 10),
  D = (n: number) => 1 + Math.floor(Math.random() * n),
  um = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
export interface Arm {
  id: string;
  n: string;
  d: string;
  t: string;
  a: 'f' | 'd' | 'x' | 'm' | 's' | 'e';
  al: string;
  x: string;
  pr: boolean;
  b: number;
}
export interface It {
  id: string;
  n: string;
  q: number;
  x: string;
}
export interface Reg {
  id: string;
  h: number;
  n: string;
  x: string;
  r: string;
  t: '' | 's' | 'f' | 'c' | 'd';
}
export interface Fru {
  t: Tf;
  n: string;
  r: string;
  o: string;
  x: string;
  f: string;
  dt: string;
  c: [string, string];
  esp: 0 | 1 | 2;
  p: [string, string][];
  tr: string[];
  es: string[];
  an: string[];
  pt: string[];
  tc: Tc[];
  fm: 'o' | 'a' | 'h';
  img?: string;
}
export interface Jr {
  cr: number;
  os: number;
  ad: number;
  ol: number;
  c: string;
  f: string;
}
export interface Mis {
  id: string;
  n: string;
  ok: boolean;
  m: number;
}
export interface Nav {
  tem: boolean;
  k: string;
  n: string;
  pv: number;
  mad: string;
  cof: number;
  com: string[];
  tri: { id: string; n: string; f: string }[];
  x: string;
}
/** Raça, estilo ou profissão feita pelo jogador. As contas usam a base, menos o que ele mudar aqui. */
export interface Px {
  n: string;
  x: string;
  t: [string, string][];
  so: boolean;
  pv?: number;
  ds?: number;
  dv?: number;
  res?: Ab[];
}
export type Ck = 'ind' | 'def' | 'cod' | 'cam' | 'tre' | 'jus' | 'loja';
export type Cx = [n: string, x: string, p?: number, d?: number];
export interface Tnd {
  n: string;
  d: number;
  xp: number;
  tu: boolean;
}
export interface Ses {
  id: string;
  h: number;
  n: string;
  l: [string, number][];
}
export interface Pat {
  n: string;
  mer: number;
  nv: number;
  x: string;
  hom: string;
  sol: number;
}
/** Bônus de fora da ficha (Tabularium). Nunca é guardado. */
export interface Bx {
  cr: number;
  ini: number;
  pe: number;
  pu: number;
  per: Record<string, number>;
  res: Record<string, number>;
}
export interface S {
  bx?: Bx;
  v: 1;
  lado: 'p' | 'm';
  nome: string;
  epi: string;
  img: string;
  nv: number;
  xp: number;
  rc: string;
  vr: string;
  aj: number[];
  bs: number[];
  bn: number[];
  est: string;
  sub: string;
  pf: string;
  aux: string;
  ps: string[];
  dob: string[];
  rs: Ab[];
  pvx: number;
  pvm: number;
  pv: number;
  pvt: number;
  pe: number;
  pex: number;
  pu: number;
  pux: number;
  dv: number;
  crx: number;
  crm: number;
  dsx: number;
  ex: number;
  cond: string[];
  tec: string[];
  prp: Tc[];
  mae: string;
  fru: Fru;
  hk: { arm: number; obs: number; rei: number; ex: number; pr: 'arm' | 'obs'; tem: boolean };
  reiT: boolean;
  on: Record<string, boolean>;
  ws: Arm[];
  eq: It[];
  ber: number;
  cam: string;
  son: string;
  ind: string[];
  def: string[];
  cod: string;
  tre: string[];
  nota: string;
  desc: string;
  car: { id: string; n: string; x: string }[];
  pt3: number;
  rec: number;
  band: string;
  fun: string;
  jr: Jr;
  fei: { id: string; n: string; v: number }[];
  tit: string;
  mer: number;
  pat: number;
  uni: string;
  sup: string;
  jus: string;
  mis: Mis[];
  pas: { h: number; x: string }[];
  put2: number;
  pet: number;
  put: number;
  auxs: { k: string; g: number }[];
  nts: Record<string, string>;
  cri: Record<Ck, Cx[]>;
  esc: Record<string, string[]>;
  px: { r?: Px; e?: Px; p?: Px };
  tnd: Tnd | null;
  ses: Ses[];
  pts: Pat[];
  nav: Nav;
  reg: Reg[];
  dk: { cor?: string; vel: 0 | 1 | 2 | 3 };
  tema: Tm;
}
export const F0 = (): Fru => ({
  t: '',
  n: '',
  r: '',
  o: '',
  x: '',
  f: '',
  dt: 'Concussão',
  c: ['#8a3fc4', '#c98af0'],
  esp: 0,
  p: [],
  tr: [],
  es: [],
  an: [],
  pt: [],
  tc: [],
  fm: 'o',
});
export const NAV0 = (): Nav => ({
  tem: false,
  k: 'p',
  n: '',
  pv: 150,
  mad: 'Cedro',
  cof: 0,
  com: [],
  tri: [],
  x: '',
});
export const CRI0 = (): S['cri'] => ({
  ind: [],
  def: [],
  cod: [],
  cam: [],
  tre: [],
  jus: [],
  loja: [],
});
export const vazia = (): S => ({
  v: 1,
  put2: 1,
  pt3: 1,
  pet: 0,
  put: 0,
  auxs: [],
  nts: {},
  cri: CRI0(),
  esc: {},
  px: {},
  tnd: null,
  ses: [],
  pts: [],
  lado: 'p',
  nome: '',
  epi: '',
  img: '',
  nv: 1,
  xp: 0,
  rc: '',
  vr: '',
  aj: [0, 0, 0, 0, 0],
  bs: [10, 10, 10, 10, 10],
  bn: [0, 0, 0, 0, 0],
  est: '',
  sub: '',
  pf: '',
  aux: '',
  ps: [],
  dob: [],
  rs: [],
  pvx: 0,
  pvm: 0,
  pv: 10,
  pvt: 0,
  pe: 2,
  pex: 0,
  pu: 0,
  pux: 0,
  dv: 1,
  crx: 0,
  crm: 0,
  dsx: 0,
  ex: 0,
  cond: [],
  tec: [],
  prp: [],
  mae: '',
  fru: F0(),
  hk: { arm: 0, obs: 0, rei: 0, ex: 0, pr: 'arm', tem: false },
  reiT: false,
  on: {},
  ws: [],
  eq: [],
  ber: 0,
  cam: '',
  son: '',
  ind: [],
  def: [],
  cod: '',
  tre: [],
  nota: '',
  desc: '',
  car: [],
  rec: 0,
  band: '',
  fun: '',
  jr: { cr: 0, os: 0, ad: 0, ol: 0, c: '#f7f3e6', f: '#12161c' },
  fei: [],
  tit: '',
  mer: 0,
  pat: 0,
  uni: '',
  sup: '',
  jus: '',
  mis: [],
  pas: [],
  nav: NAV0(),
  reg: [],
  dk: { vel: 2 },
  tema: { k: 'mar' },
});
export const ix = (k: Ab) => ABS.findIndex((a) => a.k === k),
  raca = (k: string) => RACAS.find((r) => r.k === k),
  est = (k: string) => ESTILOS.find((e) => e.k === k),
  prf = (k: string) => PROFS.find((p) => p.k === k),
  sn = (n: number) => (n >= 0 ? `+${n}` : `−${-n}`),
  mt = (n: number) => String(n).replace('.', ',');
export const ZO = (s: S) => ['zoa', 'anc'].includes(s.fru.t),
  val = (s: S, k: Ab) => {
    const i = ix(k);
    let v = s.bs[i] + s.aj[i] + s.bn[i];
    if (s.nv >= 18) {
      if (s.est === 'carateca' && (k === 'for' || k === 'des')) v += 4;
      if (s.est === 'ciborgue' && (k === 'for' || k === 'con')) v += 4;
    }
    return v;
  },
  md = (s: S, k: Ab) => Math.floor((val(s, k) - 10) / 2),
  prof = (s: S) => Math.ceil(s.nv / 4) + 1;
const RF = ['hpeixe', 'sireno'],
  forB = (s: S) =>
    s.rc === 'gigante' ? prof(s) * 2 : RF.includes(s.rc) ? prof(s) + Math.floor(prof(s) / 2) : 0;
export const resE = (s: S): Ab[] => s.px.e?.res ?? est(s.est)?.res ?? [],
  nmR = (s: S) => s.px.r?.n || raca(s.rc)?.n || '',
  nmE = (s: S) => s.px.e?.n || est(s.est)?.n || '',
  nmP = (s: S) => s.px.p?.n || prf(s.pf)?.n || '';
/** Texto das características: as da base e as criadas. */
export const tR = (s: S): { t: [string, string][]; r: [string, string][] } => {
  const r = RAC2[s.rc],
    p = s.px.r;
  return { t: [...(p?.so ? [] : (r?.t ?? [])), ...(p?.t ?? [])], r: p?.so ? [] : (r?.r ?? []) };
};
export const resT = (s: S, k: Ab) =>
    s.rs.includes(k) || !!resE(s).includes(k) || (k === 'for' && forB(s) > 0),
  res = (s: S, k: Ab) =>
    md(s, k) +
    (k === 'for' && forB(s) ? forB(s) : resT(s, k) ? prof(s) : 0) +
    (s.vr === 'zarrao' ? (k === 'for' ? 2 : k === 'des' ? -1 : 0) : 0) +
    (s.bx?.res[k] ?? 0);
/** Bônus de raça em perícia. */
const RP: Record<string, Record<string, number>> = {
  gigante: { itm: 2, acr: -5, fur: -5, pre: -5 },
  meio: { sob: 2 },
  anao: { itu: -5 },
};
export const per = (s: S, k: string) => {
  const p = PERS.find((q) => q.k === k)!,
    t = s.ps.includes(k),
    d = s.dob.includes(k),
    b = t || d ? prof(s) * (d ? 2 : 1) : s.rc === 'humano' ? Math.floor(prof(s) / 2) : 0,
    f = p.a === 'for' ? Math.max(b, forB(s)) : b;
  return (
    md(s, p.a) +
    f +
    (RP[s.rc]?.[k] ?? 0) +
    (s.vr === 'bracos' && k === 'pre' ? 2 : 0) +
    (s.vr === 'zarrao' ? (p.a === 'for' ? 2 : p.a === 'des' ? -1 : 0) : 0) +
    (s.bx?.per[k] ?? 0)
  );
};
export const grau = (s: S) => (s.nv >= 15 ? 4 : s.nv >= 10 ? 3 : s.nv >= 7 ? 2 : s.nv >= 4 ? 1 : 0),
  oficio = (s: S) => md(s, 'sab') + (s.nv >= 4 ? prof(s) : 0);
export const dvd = (s: S) =>
    s.rc === 'anao' && !s.px.e?.dv
      ? 8
      : s.px.e?.dv
        ? s.px.e.dv
        : s.rc === 'gigante'
          ? 12
          : (est(s.est)?.dv ?? 8),
  med = (d: number) => d / 2 + 1;
export const heavy = (s: S) => s.fru.pt.includes('Heavy Point');
export const pvM = (s: S) => {
  if (s.pvm > 0) return s.pvm;
  const d = dvd(s),
    c = md(s, 'con');
  let v = heavy(s)
    ? HEAVY[s.nv - 1] + (s.rc === 'gigante' ? 3 : s.rc === 'anao' ? -3 : 0) * s.nv
    : (s.px.r?.pv ?? raca(s.rc)?.pv ?? 0) + d + c + (s.nv - 1) * (med(d) + c);
  if (s.est === 'atirador' && s.sub === 'duelista') v += 2 * s.nv;
  if (s.est === 'oni' && s.nv >= 18) v += 60;
  if (s.fru.an.includes('Criatura Robusta')) v += 20;
  if (s.tre.includes('Robusto')) v += 3 * s.nv;
  if (s.tre.includes('Corpo de Guerreiro')) v += 5 * Math.max(0, c);
  v += s.pvx;
  return Math.max(1, s.ex >= 4 ? Math.floor(v / 2) : v);
};
export const total = (s: S) => s.fru.t && !ZO(s) && s.fru.esp === 2,
  peM = (s: S) => (total(s) ? 0 : 2 * s.nv + (ZO(s) ? s.nv : 0)) + s.pex + (s.bx?.pe ?? 0),
  puM = (s: S) => 2 * s.nv * (total(s) ? 2 : 1) + s.pux + (s.bx?.pu ?? 0);
const duo = (s: S, a: Ab, b: Ab) => {
  const x = md(s, a),
    y = md(s, b),
    h = Math.floor(s.nv / 2);
  return Math.max(x + Math.min(y, h), y + Math.min(x, h));
};
export const crP = (s: S): [number, string][] => {
  if (s.crm) return [[s.crm, 'Escrita à mão']];
  const l: [number, string][] = [],
    e = s.est,
    p = prof(s),
    des = md(s, 'des');
  if (e === 'ciborgue') l.push([s.nv >= 10 ? 21 : s.nv >= 6 ? 19 : 17, 'Pele de Aço']);
  else {
    l.push([10, 'Base']);
    const o: [number, string][] = [[des, 'Destreza']];
    if (s.ind.includes('Armadura de Músculos'))
      o.push([md(s, 'for'), 'Força no lugar da Destreza']);
    if (['carateca', 'oni', 'lutador'].includes(e) && s.nv >= 2)
      o.push([duo(s, 'for', 'con'), 'Força e Constituição']);
    if (e === 'guerrilheiro' && s.nv >= 2)
      o.push([duo(s, 'con', 'sab'), 'Constituição e Sabedoria']);
    if (e === 'okama') o.push([duo(s, 'con', 'esp'), 'Constituição e Espírito']);
    if (e === 'rokushiki' && s.nv >= 2) o.push([duo(s, 'des', 'con'), 'Destreza e Constituição']);
    l.push(o.sort((a, b) => b[0] - a[0])[0]);
  }
  if (['espadachim', 'ninja'].includes(e) && s.nv >= 2)
    l.push([Math.floor(p / 2), 'Defesa Ofensiva']);
  if (e === 'atirador' && s.sub === 'duelista') l.push([Math.floor(p / 2), 'Duas pistolas']);
  if (s.rc === 'anao') l.push([1, 'Alvo pequeno']);
  if (s.on.resi) l.push([1, 'Forma Resiliente']);
  if (s.fru.pt.includes('Light Point')) {
    const a = l.reduce((x, y) => x + y[0], 0);
    l.push([Math.max(0, Math.min(s.nv >= 14 ? 3 : s.nv >= 8 ? 2 : 1, 21 - a)), 'Light Point']);
  }
  if (s.on.casco) l.push([2, 'Casco']);
  if (s.on.prem && s.hk.obs >= 4) l.push([s.hk.obs >= 8 ? 2 : 1, 'Premonição']);
  if (s.crx) l.push([s.crx, 'Ajuste']);
  if (s.bx?.cr) l.push([s.bx.cr, 'Bônus e efeitos']);
  return l;
};
export const crT = (s: S) => crP(s).reduce((a, b) => a + b[0], 0);
export const desl = (s: S) => {
  let v = Math.max(
    s.px.r?.ds ?? raca(s.rc)?.ds ?? 9,
    raca(s.rc)?.vr?.find((q) => q.k === s.vr)?.ds ?? 0,
  );
  if (s.est === 'atirador' && s.sub === 'sniper') v = Math.max(v, 15);
  if (s.est === 'okama') v = Math.max(v, s.nv >= 10 ? 15 : 12);
  if (s.fru.fm !== 'o' && s.fru.es.includes('Deslocamento Superior')) v = Math.max(v, 15);
  if (s.fru.fm === 'a' && s.fru.tr.includes('Deslocamento Animal')) v = Math.max(v, 12);
  v += s.dsx;
  return s.ex >= 5 ? 0 : s.ex >= 2 ? v / 2 : v;
};
export const inic = (s: S) => md(s, 'des') + (s.bx?.ini ?? 0);
/** O dado do soco. */
const PASSO = ['1d4', '1d6', '1d8', '1d10', '1d12'],
  mx = (a: string, b: string) => (PASSO.indexOf(a) >= PASSO.indexOf(b) ? a : b);
export const soco = (s: S) => {
  const n = s.nv,
    e = est(s.est);
  let d = '1d4';
  if (s.est === 'ciborgue') d = '1d10';
  else if (e?.desarm) d = n >= 16 ? '1d10' : n >= 11 ? '1d8' : n >= 6 ? '1d6' : '1d4';
  if (s.fru.fm === 'h' && s.fru.pt.includes('Arm Point'))
    d = mx(d, n >= 16 ? '1d12' : n >= 11 ? '1d10' : n >= 6 ? '1d8' : '1d6');
  if (s.fru.fm === 'h' && s.fru.pt.includes('Kung Fu Point')) d = mx(d, '1d8');
  if (s.tre.includes('Corpo de Guerreiro')) d = mx(d, '1d8');
  if (s.rc === 'anao') d = mx(d, '1d10');
  if (s.rc === 'gigante') d = '1d12';
  return d;
};
export const extraD = (s: S): string => {
  const n = s.nv;
  if (s.est === 'atirador' || s.est === 'espadachim') return `+${n >= 16 ? 4 : n >= 9 ? 3 : 2}`;
  if (s.est === 'ninja') return `${Math.floor((n + 1) / 2)}d6`;
  if (s.est === 'ciborgue') return n >= 15 ? '1d8' : n >= 8 ? '1d6' : '1d4';
  if (s.est === 'oni') return n >= 15 ? '1d12' : n >= 8 ? '1d10' : '1d8';
  return '';
};
export const abA = (s: S, a: Arm['a']): Ab => {
  const f = md(s, 'for'),
    d = md(s, 'des'),
    sa = md(s, 'sab'),
    es = md(s, 'esp');
  if (a === 's') return 'sab';
  if (a === 'e') return 'esp';
  const alt: [Ab, number][] =
    a === 'd'
      ? [['des', d]]
      : a === 'x'
        ? [
            ['for', f],
            ['des', d],
          ]
        : [['for', f]];
  if (a === 'm' && s.est === 'rokushiki') alt.push(['des', d]);
  if ((a === 'm' || a === 'x' || a === 'f') && s.est === 'okama') alt.push(['esp', es]);
  if (['guerrilheiro', 'ciborgue'].includes(s.est)) alt.push(['sab', sa]);
  return alt.sort((x, y) => y[1] - x[1])[0][0];
};
export const dadoA = (s: S, w: Arm) => {
  if (w.d !== 'soco') return w.d;
  const k = soco(s),
    i = PASSO.indexOf(k);
  return w.a === 'm' && i < 2 && w.n !== 'Soco' ? PASSO[i + 1] : k;
};
export const haA = (s: S) => (s.hk.obs >= 9 ? 3 : s.hk.obs >= 6 ? 2 : s.hk.obs >= 3 ? 1 : 0);
export const atkA = (s: S, w: Arm) =>
  md(s, abA(s, w.a)) +
  (w.pr ? prof(s) : 0) +
  w.b +
  (s.est === 'atirador' && w.a === 'd' ? Math.floor(prof(s) / 2) : 0) +
  (s.rc === 'gigante' && w.a !== 'd' ? 1 : 0) +
  haA(s);
export const danA = (s: S, w: Arm) => {
  let n = md(s, abA(s, w.a)) + w.b;
  if (s.est === 'atirador' && w.a === 'd') n += +extraD(s);
  if (s.est === 'espadachim' && w.t === 'Cortante') n += +extraD(s);
  return n;
};
export const nAtq = (s: S) => {
  const n = s.nv,
    e = s.est;
  if (['ciborgue'].includes(e)) return n >= 6 ? 2 : 1;
  if (['espadachim', 'ninja'].includes(e)) return n >= 5 ? 2 : 1;
  if (e === 'atirador' && n >= 18) return 4;
  return n >= 11 ? 3 : n >= 5 ? 2 : 1;
};
export const critA = (s: S, w: Arm) =>
  s.est === 'espadachim' && w.t === 'Cortante' && s.nv >= 2
    ? s.nv >= 15
      ? 18
      : 19
    : s.est === 'carateca' && w.n === 'Soco' && s.nv >= 6
      ? 19
      : s.est === 'guerrilheiro' && s.nv >= 6
        ? 19
        : 20;
export const atT = (s: S) =>
    [...(est(s.est)?.at ?? ['for'])].sort((a, b) => md(s, b) - md(s, a))[0],
  cdT = (s: S) => 8 + prof(s) + md(s, atT(s)),
  mdT = (s: S) => prof(s) + md(s, atT(s)) + haA(s),
  cdF = (s: S) => 8 + prof(s) + md(s, 'esp'),
  mdF = (s: S) => prof(s) + md(s, 'esp') + haA(s);
export const soco0 = (): Arm => ({
    id: 'soco',
    n: 'Soco',
    d: 'soco',
    t: 'Concussão',
    a: 'm',
    al: '1,5 m',
    x: '',
    pr: true,
    b: 0,
  }),
  arma = (a: Aw): Arm => ({
    id: uid(),
    n: a[0],
    d: a[1],
    t: a[2],
    a: a[3],
    al: a[4],
    x: a[6],
    pr: true,
    b: 0,
  }),
  acheA = (n: string) => arma(ARMAS.find((a) => a[0] === n)!);
/* técnicas */
export const tid = (t: TL) => `${t[0]}|${t[2]}`,
  grMax = (nv: number) => GRNV.filter((n) => n > 0 && n <= nv).length,
  tcs = (s: S): TL[] =>
    TECS.filter((t) => {
      const [e, c] = t[0].split(':');
      return e === s.est && (!c || c === s.sub);
    }),
  tMae = (s: S) => (s.mae ? TECS.filter((t) => t[0] === `m:${s.mae}`) : []);
/** Quem escolhe técnica: espadachim pega 2 por grau. Rokushiki: tudo no 1 e 2, 2 no 3º e uma nos outros. */
export const cota = (s: S, g: number) =>
  s.est === 'espadachim' ? 2 : s.est === 'rokushiki' && g >= 3 ? (g === 3 ? 2 : 1) : 0;
export const sabe = (s: S): TL[] => {
  const m = grMax(s.nv);
  return [
    ...tcs(s).filter((t) => t[1] <= m && (cota(s, t[1]) ? s.tec.includes(tid(t)) : true)),
    ...tMae(s).filter((t) => s.tec.includes(tid(t))),
  ].sort((a, b) => a[1] - b[1]);
};
/* haki */
export const paM = (s: S) => {
    let n = s.nv >= 12 ? (s.nv - 11) * 2 : 0;
    if (s.rc === 'kuja') n += Math.floor(Math.min(s.nv, 11) / 2);
    if (s.reiT) n += [12, 14, 16, 18].filter((x) => x <= s.nv).length;
    return n + s.hk.ex;
  },
  paU = (s: S) => s.hk.arm + s.hk.obs + s.hk.rei,
  desp = (s: S) => s.hk.tem || s.nv >= 12,
  stg = (n: number) =>
    n >= 8 ? 'Perito' : n >= 4 ? 'Treinado' : n > 0 ? 'Inexperiente' : 'Adormecido';
/** Grau de um ofício auxiliar: três degraus em cada grau, de Amador Novato a Especialista Veterano. */
export const GA = ['Amador', 'Profissional', 'Especialista', 'Mestre', 'Grão-Mestre'],
  nomeG = (g: number) => (g >= 12 ? GA[4] : `${GA[Math.floor(g / 3)]} ${SUB[g % 3]}`),
  stepP = (nv: number) =>
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15].filter((n) => n <= nv).length - 1,
  oficioA = (s: S, g: number) => md(s, 'sab') + (g >= 3 ? prof(s) : 0);
export const auxMax = (s: S) =>
  s.def.includes('Ignorante') ? 0 : s.ind.includes('Pau-Para-Toda-Obra') ? 3 : 1;
export const nvXp = (x: number) => XPS.filter((v) => v <= x).length;
export const log = (s: S, n: string, x: string, r: string, t: Reg['t'] = ''): S => ({
  ...s,
  reg: [{ id: uid(), h: Date.now(), n, x, r, t }, ...s.reg].slice(0, 160),
});
export const rola = (t: string): { v: number; l: number[]; n: number } => {
  let v = 0,
    n = 0;
  const l: number[] = [];
  for (const m of t
    .replace(/−/g, '-')
    .matchAll(/([+-]?)\s*(\d*)d(\d+)|([+-]?)\s*(\d+)(?!\s*\d*d)/gi)) {
    if (m[3]) {
      const q = Math.min(60, +(m[2] || 1)),
        f = Math.max(1, Math.min(1000, +m[3])),
        r = Array.from({ length: q }, () => D(f));
      n = n || f;
      l.push(...r);
      v += (m[1] === '-' ? -1 : 1) * r.reduce((a, b) => a + b, 0);
    } else v += (m[4] === '-' ? -1 : 1) * +m[5];
  }
  return { v, l, n };
};
export const fere = (s: S, n: number): S => {
    const t = Math.min(s.pvt, n);
    return { ...s, pvt: s.pvt - t, pv: Math.max(0, s.pv - (n - t)) };
  },
  cura = (s: S, n: number): S => ({ ...s, pv: Math.min(pvM(s), s.pv + n) });
/** Gasta energia ou usuário. O temporário sai primeiro. */
export const gasta = (s: S, k: 'pe' | 'pu', n: number): S => {
    const q = k === 'pe' ? 'pet' : 'put',
      t = Math.min(s[q], n);
    return { ...s, [q]: s[q] - t, [k]: Math.max(0, s[k] - (n - t)) };
  },
  tem = (s: S, k: 'pe' | 'pu') => s[k] + (k === 'pe' ? s.pet : s.put);
export const cheia = (s: S): S => ({ ...s, pv: pvM(s), pe: peM(s), pu: puM(s), dv: s.nv });
export const longo = (s: S): S => {
  const ex = Math.max(0, s.ex - 1),
    h = Math.floor(s.nv / 2),
    z = { ...s, ex };
  return {
    ...z,
    pv: pvM(z),
    pvt: 0,
    pet: 0,
    put: 0,
    pe: Math.min(peM(s), s.pe + (s.ex > 0 ? Math.floor(h / 2) : h)),
    pu: puM(s),
    dv: Math.min(s.nv, s.dv + Math.max(1, Math.floor(s.nv / 2))),
    on: {},
  };
};
/** Mudou algo que mexe no máximo: ajusta o que passou do teto e soma o que cresceu. */
export const segue = (a: S, b: S): S => {
  const g = (x: number, m0: number, m1: number) =>
    Math.max(0, Math.min(m1, x + Math.max(0, m1 - m0)));
  return {
    ...b,
    pv: g(b.pv, pvM(a), pvM(b)),
    pe: g(b.pe, peM(a), peM(b)),
    pu: g(b.pu, puM(a), puM(b)),
    dv: Math.max(0, Math.min(b.nv, b.dv + Math.max(0, b.nv - a.nv))),
  };
};
export const fama = (r: number) => [...FAMA].reverse().find((f) => r >= f[0])!,
  prox = (r: number) => FAMA.find((f) => f[0] > r),
  bl = (n: number) => '฿ ' + Math.round(n).toLocaleString('pt-BR');
export const pats = (s: S): Pat[] => (s.pts.length ? s.pts : PATS),
  patente = (s: S) => pats(s)[Math.max(0, Math.min(pats(s).length - 1, s.pat))],
  podeSubir = (s: S) => {
    const p = pats(s)[s.pat + 1];
    return p && s.mer >= p.mer && s.nv >= p.nv ? p : null;
  };
export const nav = (s: S) => NAVS.find((n) => n.k === s.nav.k) ?? NAVS[0];
/** Deserta ou se alista. Guarda os dois passados. */
export const vira = (s: S): S => {
  if (s.lado === 'm') {
    const p = patente(s),
      v = Math.max(
        s.rec,
        [5, 6, 7, 8, 12, 18, 25, 35, 42, 50, 80, 120, 200, 300, 450, 700, 1500, 3000][
          Math.min(17, s.pat)
        ] * 1e6,
      );
    return log(
      {
        ...s,
        lado: 'p',
        rec: v,
        pas: [{ h: Date.now(), x: `Largou a Marinha como ${p.n}` }, ...s.pas],
        fei: [{ id: uid(), n: `Desertou como ${p.n}`, v }, ...s.fei],
      },
      'Desertou',
      p.n,
      bl(v),
      'c',
    );
  }
  return log(
    {
      ...s,
      lado: 'm',
      pas: [{ h: Date.now(), x: `Entrou para a Marinha com ${bl(s.rec)} pela cabeça` }, ...s.pas],
    },
    'Entrou para a Marinha',
    bl(s.rec),
    '',
    'c',
  );
};
/* ---------- sorteio ---------- */
const A1 = [
    'Baro',
    'Cali',
    'Dorna',
    'Ezzo',
    'Fina',
    'Gorbo',
    'Hima',
    'Izo',
    'Jaca',
    'Kero',
    'Lumi',
    'Maré',
    'Nacho',
    'Olga',
    'Pepe',
    'Quina',
    'Rasca',
    'Sálvia',
    'Tatu',
    'Ursa',
    'Vento',
    'Xaréu',
    'Zeca',
    'Pitanga',
    'Tainha',
    'Coral',
    'Bento',
    'Jurema',
    'Moss',
    'Rufo',
  ],
  A2 = [
    'Barbosa',
    'Trovão',
    'Sete-Mares',
    'Quebra-Mar',
    'Figueira',
    'Dente-de-Ouro',
    'Maresia',
    'da Ponta',
    'Ferraz',
    'Caramujo',
    'Salgado',
    'Vela',
    'Pólvora',
    'do Cais',
    'Marola',
    'Tempestade',
    'Lanterna',
    'Bússola',
  ],
  EP = [
    'o Sem-Pressa',
    'Mão de Âncora',
    'a Raposa do Cais',
    'Olho de Vidro',
    'o Que Ri',
    'Três Nós',
    'Cão de Convés',
    'a Maré Baixa',
    'Punho de Sal',
    'o Último a Sair',
    'Pé de Vento',
    'a Lâmina Cega',
    'Dez Pratos',
    'o Teimoso',
  ],
  BD = [
    'Piratas do Galo Azul',
    'Piratas da Maré Torta',
    'Piratas do Dente Mole',
    'Piratas da Panela Vazia',
    'Piratas do Sol de Lata',
    'Piratas da Última Garrafa',
    'Piratas do Polvo Manco',
  ],
  SO = [
    'Achar a ilha que o avô jurava ter visto',
    'Comer o melhor prato de cada mar',
    'Ter um navio que ninguém consiga afundar',
    'Mapear o mundo inteiro à mão',
    'Provar que o irmão é inocente',
    'Ser lembrado por uma cidade, uma só',
    'Vencer quem levou o braço do mestre',
    'Ouvir a música que não tem fim',
    'Ver a neve cair no deserto',
  ];
export const nomeA = () => `${um(A1)} ${um(A2)}`,
  epiA = () => um(EP),
  bandoA = () => um(BD),
  sonhoA = () => um(SO);
export const PAD = [15, 14, 13, 10, 8],
  r4 = () => {
    const l = Array.from({ length: 4 }, () => D(6)).sort((a, b) => b - a);
    return l[0] + l[1] + l[2];
  };
/** Distribui os valores pelo que o estilo mais usa. */
export const ordem = (e: string): Ab[] =>
  (
    ({
      atirador: ['des', 'sab', 'con', 'esp', 'for'],
      carateca: ['for', 'con', 'des', 'esp', 'sab'],
      ciborgue: ['sab', 'con', 'for', 'des', 'esp'],
      espadachim: ['for', 'des', 'con', 'esp', 'sab'],
      oni: ['for', 'con', 'des', 'esp', 'sab'],
      guerrilheiro: ['sab', 'con', 'des', 'for', 'esp'],
      lutador: ['for', 'con', 'esp', 'des', 'sab'],
      ninja: ['des', 'con', 'sab', 'esp', 'for'],
      okama: ['esp', 'con', 'des', 'for', 'sab'],
      rokushiki: ['des', 'con', 'for', 'sab', 'esp'],
    }) as Record<string, Ab[]>
  )[e] ?? ['for', 'des', 'con', 'sab', 'esp'];
const EQ: Record<string, string[]> = {
  atirador: ['Pistola', 'Pistola'],
  espadachim: ['Katana', 'Katana'],
  oni: ['Kanabo'],
  guerrilheiro: ['Mosquete'],
  ninja: ['Katana', 'Adaga ou kunai', 'Shuriken'],
  carateca: ['Tonfas'],
  lutador: ['Luva de espinhos'],
  okama: ['Bastão'],
  rokushiki: ['Nunchaku'],
};
export const inicio = (s: S): S => {
  const e = est(s.est);
  if (!e) return s;
  const ws = [soco0(), ...(EQ[s.est] ?? []).map((n) => acheA(n))];
  if (s.est === 'atirador' && s.sub === 'sniper') ws.splice(1, 2, acheA('Mosquete'));
  const b = Array.from({ length: e.ber[0] }, () => D(e.ber[1])).reduce((a, c) => a + c, 0) * 1000;
  const it: It[] = [
    ...(prf(s.pf)?.eq ? prf(s.pf)!.eq.split(', ') : []),
    ...(['atirador', 'guerrilheiro'].includes(s.est) ? ['Munição esférica'] : []),
    ...(s.est === 'ciborgue' ? ['Combustível'] : []),
  ].map((n) => ({
    id: uid(),
    n,
    q: n.startsWith('Munição') ? 80 : n === 'Combustível' ? 20 : 1,
    x: '',
  }));
  return { ...s, ws, eq: it, ber: b };
};
export const sorteado = (lado: 'p' | 'm', nv = 1): S => {
  let s = vazia();
  s.lado = lado;
  s.nv = nv;
  s.xp = XPS[nv - 1];
  const r = um(RACAS.filter((q) => nv >= 10 || !q.dica));
  s.rc = r.k;
  s.vr = r.vr ? um(r.vr).k : '';
  const e = um(
    ESTILOS.filter(
      (q) =>
        q.k !== 'carateca' || ['hpeixe', 'meio', 'sireno'].includes(r.k) || Math.random() < 0.2,
    ),
  );
  s.est = e.k;
  s.sub = e.sub ? um(e.sub.o)[0] : '';
  const o = ordem(e.k);
  o.forEach((k, i) => {
    s.bs[ix(k)] = PAD[i];
  });
  s.aj[ix(o[0])] = 2;
  s.aj[ix(o[1])] = 2;
  if (r.k === 'humano') {
    s.aj[ix(o[2])] = 1;
    s.rs = [um(ABS.map((a) => a.k).filter((k) => !e.res.includes(k)))];
  }
  const p = um(PROFS.filter((q) => q.k !== 'nenhuma'));
  s.pf = p.k;
  const mist = <T>(l: T[]) => [...l].sort(() => Math.random() - 0.5);
  s.ps = mist(e.ps).slice(0, e.np);
  s.ps.push(...mist(p.ps.filter((q) => !s.ps.includes(q))).slice(0, 2));
  if (r.k === 'humano')
    s.ps.push(...mist(PERS.map((q) => q.k).filter((q) => !s.ps.includes(q))).slice(0, 3));
  s.nome = nomeA();
  s.epi = epiA();
  s.son = sonhoA();
  if (lado === 'p') {
    s.band = bandoA();
    s.fun = um(['Combatente', 'Imediato', p.n]);
    s.jr = {
      cr: D(6) - 1,
      os: D(5) - 1,
      ad: D(7) - 1,
      ol: D(5) - 1,
      c: '#f7f3e6',
      f: um(['#12161c', '#7a1f2a', '#123a5a', '#3a1f5a']),
    };
  }
  s.nv >= 4 &&
    [4, 8, 12, 16, 19]
      .filter((n) => n <= nv)
      .forEach((_, i) => {
        const k = ix(o[i < 2 ? 0 : 1]);
        if (s.bs[k] + s.aj[k] + s.bn[k] <= 18) s.bn[k] += 2;
        else s.bn[ix(o[2])] += 2;
      });
  const m = grMax(nv);
  for (let g = 1; g <= m; g++) {
    const c = cota(s, g);
    if (c)
      s.tec.push(
        ...mist(tcs(s).filter((t) => t[1] === g))
          .slice(0, c)
          .map(tid),
      );
  }
  if (lado === 'p' && nv > 1) {
    const q = um([5, 8, 12, 16, 22, 30]) * 1e6 * Math.ceil((nv * nv) / 14);
    s.rec = q;
    s.fei = [{ id: uid(), n: um(FEITOS)[0], v: q }];
  }
  if (lado === 'm') {
    s.uni = um(UNID);
    s.fun = um(FMAR);
    s.jus = um(JUST)[0];
    s.pat = [0, 2, 4, 5, 6, 7, 8, 9, 10, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 16][
      Math.max(0, Math.min(19, nv - 1))
    ];
    s.mer = PATS[s.pat].mer;
  }
  s.ind = [um(INDS.filter((q) => q[0] !== 'Ambição do Rei'))[0]];
  s.def = [um(DEFS)];
  s.cod = um(CODS)[0];
  s.cam = um(CAMS)[0];
  s = inicio(s);
  return cheia(s);
};
/* ---------- leitura ---------- */
const nn = (v: unknown, d: number, a: number, b: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d,
  st = (v: unknown, m = 4000) => (typeof v === 'string' ? v.slice(0, m) : ''),
  ls = <T>(v: unknown, f: (q: Record<string, unknown>) => T, m = 200): T[] =>
    Array.isArray(v)
      ? v
          .filter((q) => q && typeof q === 'object')
          .slice(0, m)
          .map((q) => f(q as Record<string, unknown>))
      : [],
  ss = (v: unknown, m = 200): string[] =>
    Array.isArray(v) ? v.filter((q) => typeof q === 'string').slice(0, m) : [],
  five = (v: unknown, d: number, a: number, b: number) =>
    ABS.map((_, i) => nn(Array.isArray(v) ? v[i] : undefined, d, a, b)),
  hex = (v: unknown, d: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : d),
  rec = (v: unknown): Record<string, number> =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? (Object.fromEntries(
          Object.entries(v).filter(([, n]) => typeof n === 'number' && n > 0),
        ) as Record<string, number>)
      : {};
const im = (v: unknown) => (typeof v === 'string' && v.startsWith('data:image/') ? v : '');
export const lerPats = (v: unknown): Pat[] =>
  ls(
    v,
    (w) => ({
      n: st(w.n, 60) || 'Sem nome',
      mer: nn(w.mer, 0, -999, 99999),
      nv: nn(w.nv, 1, 1, 20),
      x: st(w.x, 200),
      hom: st(w.hom, 60),
      sol: nn(w.sol, 0, 0, 9e12),
    }),
    40,
  );
export const lerFr = (fr: Record<string, unknown>): Fru => ({
  ...F0(),
  t: (['par', 'log', 'zoa', 'anc', 'mit'].includes(fr.t as string) ? fr.t : '') as Tf,
  n: st(fr.n, 90),
  r: st(fr.r, 30),
  o: st(fr.o, 60),
  x: st(fr.x),
  f: st(fr.f, 400),
  dt: st(fr.dt, 30) || 'Concussão',
  c: [hex((fr.c as string[])?.[0], '#8a3fc4'), hex((fr.c as string[])?.[1], '#c98af0')],
  esp: nn(fr.esp, 0, 0, 2) as 0,
  p: Array.isArray(fr.p)
    ? fr.p
        .filter((x) => Array.isArray(x))
        .slice(0, 4)
        .map((x) => [st(x[0], 60), st(x[1], 600)] as [string, string])
    : [],
  tr: ss(fr.tr, 8),
  es: ss(fr.es, 10),
  an: ss(fr.an, 6),
  pt: ss(fr.pt, 8),
  tc: ls(fr.tc, tcL, 40),
  fm: fr.fm === 'a' || fr.fm === 'h' ? fr.fm : 'o',
  ...(im(fr.img) ? { img: im(fr.img) } : {}),
});
const tcL = (q: Record<string, unknown>): Tc => ({
  id: st(q.id, 20) || uid(),
  n: st(q.n, 90),
  tp: q.tp === 'aux' || q.tp === 'estilo' ? q.tp : 'fruta',
  g: nn(q.g, 1, 1, 6),
  d: nn(q.d, 0, 0, 18),
  alv: (['um', 'area', 'reto', 'perto'].includes(q.alv as string) ? q.alv : 'um') as Tc['alv'],
  fm: (['cone', 'esfera', 'linha', 'toque'].includes(q.fm as string) ? q.fm : 'linha') as Tc['fm'],
  dt: st(q.dt, 30) || 'Concussão',
  tr: (ABS.some((a) => a.k === q.tr) ? q.tr : '') as Tc['tr'],
  ac: (['A', 'V', 'B', 'R'].includes(q.ac as string) ? q.ac : 'A') as Tc['ac'],
  co: ss(q.co, 4),
  ef: rec(q.ef),
  re: rec(q.re),
  x: st(q.x, 1500),
});
export const lerTm = (v: unknown): Tm => {
  const q = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>,
    o: Record<string, unknown> = { k: st(q.k, 20) || 'mar' };
  for (const k of ['cena', 'cl', 'ft', 'fb', 'md'])
    if (typeof q[k] === 'string') o[k] = st(q[k], 30);
  if (typeof q.img === 'string' && q.img.startsWith('data:image/')) o.img = q.img;
  if (q.c && typeof q.c === 'object')
    o.c = Object.fromEntries(
      Object.entries(q.c).filter(([, c]) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)),
    );
  if (typeof q.ts === 'number') o.ts = nn(q.ts, 100, 80, 140);
  for (const k of ['st', 'par', 'nt']) if (q[k]) o[k] = k === 'nt' && q[k] === 2 ? 2 : 1;
  return o as unknown as Tm;
};
export function conserta(v: unknown): S | null {
  if (!v || typeof v !== 'object') return null;
  const q = v as Record<string, unknown>;
  if (!('bs' in q) || !('est' in q)) return null;
  const b = vazia(),
    hk = (q.hk ?? {}) as Record<string, unknown>,
    fr = (q.fru ?? {}) as Record<string, unknown>,
    jr = (q.jr ?? {}) as Record<string, unknown>,
    nv = (q.nav ?? {}) as Record<string, unknown>,
    dk = (q.dk ?? {}) as Record<string, unknown>,
    N = (k: keyof S, a: number, z: number) => nn(q[k], b[k] as number, a, z);
  return {
    ...b,
    lado: q.lado === 'm' ? 'm' : 'p',
    nome: st(q.nome, 90),
    epi: st(q.epi, 90),
    img: im(q.img),
    nv: N('nv', 1, 20),
    xp: N('xp', 0, 9e6),
    rc: raca(st(q.rc)) ? st(q.rc) : '',
    vr: st(q.vr, 20),
    aj: five(q.aj, 0, -9, 9),
    bs: five(q.bs, 10, 1, 30),
    bn: five(q.bn, 0, -20, 30),
    est: est(st(q.est)) ? st(q.est) : '',
    sub: st(q.sub, 20),
    pf: prf(st(q.pf)) ? st(q.pf) : '',
    aux: '',
    auxs: ls(
      Array.isArray(q.auxs) ? q.auxs : prf(st(q.aux)) ? [{ k: q.aux, g: 0 }] : [],
      (w) => ({ k: st(w.k, 20), g: nn(w.g, 0, 0, 12) }),
      8,
    ).filter((w) => prf(w.k)),
    pet: N('pet', 0, 999),
    put: N('put', 0, 999),
    nts: Object.fromEntries(
      Object.entries((q.nts ?? {}) as object)
        .filter(([, x]) => typeof x === 'string')
        .map(([k, x]) => [k.slice(0, 90), String(x).slice(0, 600)]),
    ),
    cri: Object.fromEntries(
      Object.keys(CRI0()).map((k) => [
        k,
        (Array.isArray(((q.cri ?? {}) as Record<string, unknown>)[k])
          ? (q.cri as Record<string, unknown[]>)[k]
          : []
        )
          .filter((w) => Array.isArray(w))
          .slice(0, 60)
          .map((w) => {
            const z = w as unknown[];
            return [st(z[0], 90), st(z[1], 1500), nn(z[2], 0, 0, 9e12), nn(z[3], 0, 0, 9999)] as Cx;
          }),
      ]),
    ) as S['cri'],
    esc: Object.fromEntries(
      Object.entries((q.esc ?? {}) as object).map(([k, x]) => [k.slice(0, 30), ss(x, 40)]),
    ),
    px: Object.fromEntries(
      (['r', 'e', 'p'] as const).flatMap((k) => {
        const w = ((q.px ?? {}) as Record<string, unknown>)[k] as
          Record<string, unknown> | undefined;
        if (!w || typeof w !== 'object') return [];
        const z: Px = {
          n: st(w.n, 90),
          x: st(w.x, 1500),
          so: !!w.so,
          t: (Array.isArray(w.t) ? w.t : [])
            .filter((y) => Array.isArray(y))
            .slice(0, 30)
            .map((y) => [st(y[0], 90), st(y[1], 1200)] as [string, string]),
        };
        for (const f of ['pv', 'ds', 'dv'] as const)
          if (typeof w[f] === 'number') z[f] = nn(w[f], 0, 0, 200);
        if (Array.isArray(w.res))
          z.res = ss(w.res, 5).filter((y) => ABS.some((a) => a.k === y)) as Ab[];
        return [[k, z]];
      }),
    ),
    tnd:
      q.tnd && typeof q.tnd === 'object'
        ? (() => {
            const w = q.tnd as Record<string, unknown>;
            return st(w.n, 90)
              ? { n: st(w.n, 90), d: nn(w.d, 0, 0, 9999), xp: nn(w.xp, 0, 0, 9e6), tu: !!w.tu }
              : null;
          })()
        : null,
    ses: ls(
      q.ses,
      (w) => ({
        id: st(w.id, 20) || uid(),
        h: nn(w.h, 0, 0, 9e15),
        n: st(w.n, 160),
        l: (Array.isArray(w.l) ? w.l : [])
          .filter((y) => Array.isArray(y))
          .slice(0, 12)
          .map((y) => [st(y[0], 90), nn(y[1], 0, -9e6, 9e6)] as [string, number]),
      }),
      80,
    ),
    pts: lerPats(q.pts),
    ps: ss(q.ps, 20),
    dob: ss(q.dob, 20),
    rs: ss(q.rs, 5).filter((k) => ABS.some((a) => a.k === k)) as Ab[],
    pvx: N('pvx', -999, 9999),
    pvm: N('pvm', 0, 9999),
    pv: N('pv', 0, 9999),
    pvt: N('pvt', 0, 9999),
    pe: N('pe', 0, 999),
    pex: N('pex', -99, 999),
    pu:
      q.put2 || (fr.t && !['zoa', 'anc', 'mit'].includes(fr.t as string))
        ? N('pu', 0, 999)
        : Math.max(0, 2 * N('nv', 1, 20) + nn(q.pux, 0, -200, 500)),
    pux: N('pux', -99, 999),
    dv: N('dv', 0, 20),
    crx: N('crx', -20, 30),
    crm: N('crm', 0, 60),
    dsx: N('dsx', -30, 60),
    ex: N('ex', 0, 6),
    cond: ss(q.cond, 30),
    tec: ss(q.tec, 90),
    prp: ls(q.prp, tcL, 40),
    mae: st(q.mae, 20),
    fru: lerFr(fr),
    hk: {
      arm: nn(hk.arm, 0, 0, 10),
      obs: nn(hk.obs, 0, 0, 10),
      rei: nn(hk.rei, 0, 0, 6),
      ex: nn(hk.ex, 0, 0, 40),
      pr: hk.pr === 'obs' ? 'obs' : 'arm',
      tem: !!hk.tem,
    },
    reiT: !!q.reiT,
    on: Object.fromEntries(
      Object.entries((q.on ?? {}) as object).filter(([, x]) => x === true),
    ) as Record<string, boolean>,
    ws: ls(
      q.ws,
      (w) => ({
        id: st(w.id, 20) || uid(),
        n: st(w.n, 90),
        d: st(w.d, 30) || '1d4',
        t: st(w.t, 40),
        a: (['f', 'd', 'x', 'm', 's', 'e'].includes(w.a as string) ? w.a : 'f') as Arm['a'],
        al: st(w.al, 40),
        x: st(w.x, 300),
        pr: w.pr !== false,
        b: nn(w.b, 0, -20, 30),
      }),
      30,
    ),
    eq: ls(
      q.eq,
      (w) => ({
        id: st(w.id, 20) || uid(),
        n: st(w.n, 160),
        q: nn(w.q, 1, 0, 9999),
        x: st(w.x, 600),
      }),
      150,
    ),
    ber: N('ber', -9e12, 9e12),
    cam: st(q.cam, 90),
    son: st(q.son),
    ind: ss(q.ind, 20),
    def: ss(q.def, 20),
    cod: st(q.cod, 90),
    tre: ss(q.tre, 70),
    nota: st(q.nota, 20000),
    desc: st(q.desc, 8000),
    car: ls(q.car, (w) => ({ id: st(w.id, 20) || uid(), n: st(w.n, 90), x: st(w.x, 1500) }), 40),
    rec: N('rec', 0, 9e12),
    band: st(q.band, 90),
    fun: st(q.fun, 60),
    jr: {
      cr: nn(jr.cr, 0, 0, 9),
      os: nn(jr.os, 0, 0, 9),
      ad: nn(jr.ad, 0, 0, 9),
      ol: nn(jr.ol, 0, 0, 9),
      c: hex(jr.c, '#f7f3e6'),
      f: hex(jr.f, '#12161c'),
    },
    fei: ls(
      q.fei,
      (w) => ({ id: st(w.id, 20) || uid(), n: st(w.n, 160), v: nn(w.v, 0, -9e12, 9e12) }),
      80,
    ),
    tit: st(q.tit, 30),
    mer: N('mer', -99, 9999),
    pat: q.pt3 || (Array.isArray(q.pts) && q.pts.length) ? N('pat', 0, 60) : PATV[N('pat', 0, 13)],
    uni: st(q.uni, 90),
    sup: st(q.sup, 90),
    jus: st(q.jus, 60),
    mis: ls(
      q.mis,
      (w) => ({ id: st(w.id, 20) || uid(), n: st(w.n, 200), ok: !!w.ok, m: nn(w.m, 1, -20, 20) }),
      80,
    ),
    pas: ls(q.pas, (w) => ({ h: nn(w.h, 0, 0, 9e15), x: st(w.x, 200) }), 20),
    nav: {
      tem: !!nv.tem,
      k: NAVS.some((n) => n.k === nv.k) ? (nv.k as string) : 'p',
      n: st(nv.n, 90),
      pv: nn(nv.pv, 150, 0, 5000),
      mad: st(nv.mad, 20) || 'Cedro',
      cof: nn(nv.cof, 0, -9e12, 9e12),
      com: ss(nv.com, 40),
      tri: ls(nv.tri, (w) => ({ id: st(w.id, 20) || uid(), n: st(w.n, 90), f: st(w.f, 60) }), 80),
      x: st(nv.x, 8000),
    },
    reg: ls(
      q.reg,
      (w) => ({
        id: st(w.id, 20) || uid(),
        h: nn(w.h, 0, 0, 9e15),
        n: st(w.n, 120),
        x: st(w.x, 200),
        r: st(w.r, 30),
        t: (['s', 'f', 'c', 'd'].includes(w.t as string) ? w.t : '') as Reg['t'],
      }),
      160,
    ),
    dk: {
      vel: nn(dk.vel, 2, 0, 3) as 2,
      ...(typeof dk.cor === 'string' ? { cor: hex(dk.cor, '#e8452c') } : {}),
    },
    tema: lerTm(q.tema),
  };
}
export { CUSTO };
