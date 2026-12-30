/* Uma técnica pronta para usar. */
import { cdT, mdT, total, type S } from './calc';
import type { TL } from './tecs';
export const AC: Record<string, string> = {
    A: 'Ação',
    V: 'Ação versátil',
    B: 'Ação bônus',
    R: 'Reação',
  },
  ABN: Record<string, string> = {
    F: 'Força',
    D: 'Destreza',
    C: 'Constituição',
    S: 'Sabedoria',
    E: 'Espírito',
  };
export interface Gp {
  n: string;
  g: number;
  c: number;
  p: 'pe' | 'pu';
  d: string;
  md: string;
  tr: string;
  co: string[];
  al: string;
  ac: string;
  du: string;
  x: string;
  pg?: number;
  cb?: boolean;
  cd: number;
  at: number;
  cr: number;
  va?: { d: string; mx: number };
  so?: number;
  uma?: boolean;
  tl?: TL;
}
const VAR: Record<string, [string, number]> = {
  'Heavy Strike': ['1d12', 5],
  'Great Stomp': ['1d6', 9],
  'Disparo Estratégico': ['1d12', 14],
  'Defesa Improvisada': ['', 12],
};
export const deTL = (s: S, t: TL): Gp => ({
  n: t[2],
  g: t[1],
  c: t[3],
  p: total(s) ? 'pu' : 'pe',
  d: t[7],
  md: t[8],
  tr: t[9],
  co: t[10],
  al: t[5],
  ac: t[4],
  du: t[6],
  x: t[13],
  pg: t[12],
  cb: !!t[11],
  cd: cdT(s),
  at: mdT(s),
  tl: t,
  cr: /18-20/.test(t[13]) ? 18 : /19-20/.test(t[13]) ? 19 : 20,
  ...(VAR[t[2]] ? { va: { d: VAR[t[2]][0], mx: VAR[t[2]][1] } } : {}),
});
