/* Miniaturas dos temas e fundo dos cartões da biblioteca. */
import { arte } from './arte';
import { NF, lum } from './folhas';
import type { F, Vis } from './tipos';
import { CENAS, cenaDe } from './cenas';
export const mini = (k: string) => arte(k) || arte(k.replace(/^[mv]-/, 'k-'));
type L = Vis['l'];
export const NOL: Record<number, [string, string]> = {
  1: ['Ídolo de Pedra', 'Preta, com etiquetas rasgadas'],
  2: ['A Noite do Krampus', 'Moldura de nanquim e ramos'],
  3: ['A Vigília', 'Pedra e trança celta'],
  5: ['A Vigília, página', 'Pedra e trança, como no livro'],
  4: ['Dossiê', 'O arquivo do caso'],
  6: ['Higan', 'Terror japonês'],
  7: ['Areia', 'Egito, com templo e vale'],
  14: ['Alcázar', 'Arco, azulejo e deserto'],
  15: ['Chefe', 'Três páginas, com fases'],
  16: ['Tarô', 'A carta da criatura'],
  17: ['Raio X', 'Chapa na caixa de luz'],
  18: ['Cartaz', 'Aviso pregado na madeira'],
  19: ['Abismo', 'Horror cósmico, com olho e tentáculos'],
  13: ['Fita', 'Tela de videocassete'],
  8: ['Autópsia', 'Laudo com foto presa'],
  9: ['Câmera', 'Filmagem, com o PV na bateria'],
  10: ['Bestiário', 'Livro antigo'],
  11: ['Ritual', 'Círculo que muda com o elemento'],
};
export const OFL: L[] = [1, 2, 3],
  PEL: L[] = [6, 19, 7, 14, 13],
  MOL: L[] = [15, 5, 8, 9, 10, 11, 16, 17, 18, 4];
const FU: Record<number, string> = {
    1: '#070606',
    2: '#000000',
    3: '#050b0e',
    4: '#070606',
    5: '#050b0e',
    6: '#150b0d',
    7: '#2c1e12',
    14: '#22152f',
    15: '#0d0704',
    16: '#14121e',
    17: '#04090f',
    18: '#dcc9a0',
    8: '#d9d5c3',
    9: '#060a0b',
    10: '#dcc698',
    11: '#0e0b06',
    13: '#080c18',
    19: '#030607',
  },
  NO: Record<number, string> = {
    1: 'gup',
    2: 'phi',
    3: 'fell',
    4: 'gup',
    5: 'fell',
    6: 'min',
    7: 'cin',
    14: 'mes',
    15: 'phi',
    16: 'cin',
    17: 'spe',
    18: 'ult',
    8: 'spe',
    9: 'vt',
    10: 'fell',
    11: 'cin',
    13: 'vt',
    19: 'got',
  };
/** O cartão da biblioteca se veste igual à folha. */
export const veste = (f: F) => {
  const v = f.vis,
    cn = cenaDe(f),
    fu = v.bg || v.fi || (cn ? CENAS[cn][2] : ''),
    pap = v.l === 8 || v.l === 10 || v.l === 18,
    k = v.fun || (v.claro && !pap ? '#ece6da' : FU[v.l]),
    t = v.let || (lum(k) > 0.45 ? '#1a1310' : '#ffffff'),
    nf = NF[v.fn] ?? NF[NO[v.l]],
    meu = !!(v.cor || v.fun || v.claro) || [1, 4, 9, 11, 15, 16].includes(v.l);
  return { k, t, nf, u: fu || mini(`k-${v.l}`), meu: meu && !fu, l: fu ? 0 : v.l, fu: !!fu };
};
