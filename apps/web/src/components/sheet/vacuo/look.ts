import type { SheetValues } from '@tabula/domain';
import type { CSSProperties } from 'react';
import { textOf } from './rules';

/** Os campos da ficha que guardam a aparência, além do lugar. */
export const LOOK_FIELDS = [
  'cor',
  'fundo',
  'monitor',
  'letra',
  'tom',
  'corte',
  'marcador',
] as const;
export type LookField = (typeof LOOK_FIELDS)[number];

/** A aparência da folha: o lugar dá as cores, e a pessoa muda o que quiser por cima. */
export const COLORS = [
  ['', 'Do lugar'],
  ['#8fe0cf', 'Fósforo'],
  ['#ffbd73', 'Âmbar'],
  ['#7cc9ff', 'Gelo'],
  ['#ff7f6b', 'Emergência'],
  ['#cdb9ff', 'Vazio'],
  ['#b8e04a', 'Ácido'],
  ['#ff9fce', 'Neon'],
  ['#e8ecee', 'Aço'],
  ['#ff5470', 'Rubi'],
  ['#ffd84a', 'Solda'],
  ['#e0a07a', 'Cobre'],
  ['#4fe08a', 'Fósforo verde'],
  ['#3fd8ff', 'Plasma'],
  ['#8fa4ff', 'Cobalto'],
  ['#e08cff', 'Violeta'],
  ['#d8cdb0', 'Osso'],
] as const;
export const BACKDROPS = [
  ['grade', 'Grade'],
  ['estrelas', 'Estrelas'],
  ['colmeia', 'Colmeia'],
  ['radar', 'Radar'],
  ['perigo', 'Faixa de perigo'],
  ['circuito', 'Circuito'],
  ['nebulosa', 'Nebulosa'],
  ['casulo', 'Casulo'],
  ['placas', 'Placas de casco'],
  ['pontos', 'Pontos'],
  ['chuva', 'Chuva de dados'],
  ['liso', 'Liso'],
] as const;
export const MONITORS = [
  ['limpo', 'Limpo'],
  ['linhas', 'Tubo antigo'],
  ['gasto', 'Vidro gasto'],
  ['estatica', 'Estática'],
  ['visor', 'Visor de capacete'],
  ['brilho', 'Brilho'],
] as const;
export const LETTERS = [
  ['painel', 'Painel'],
  ['terminal', 'Terminal'],
  ['carga', 'Estêncil'],
  ['relatorio', 'Relatório'],
  ['cabine', 'Cabine'],
  ['diario', 'Diário'],
  ['mao', 'Escrita à mão'],
] as const;
export const TONES = [
  ['normal', 'Calmo'],
  ['vivo', 'Vivo'],
  ['cinza', 'Cinza'],
  ['preto', 'Preto total'],
] as const;
export const CUTS = [
  ['chanfro', 'Chanfrado'],
  ['reto', 'Reto'],
  ['curvo', 'Curvo'],
  ['mira', 'Cantos de mira'],
] as const;
export const GAUGES = [
  ['octogono', 'Octógono'],
  ['barra', 'Barra'],
  ['inclinado', 'Inclinado'],
  ['losango', 'Losango'],
  ['pino', 'Pino'],
] as const;

/** Um visual inteiro de uma vez. Depois dá para mudar cada parte. */
export const PRESETS: readonly { name: string; values: Record<LookField, string> }[] = [
  ['Painel de bordo', '', 'grade', 'limpo', 'painel', 'normal', 'chanfro', 'octogono'],
  ['Fósforo de 1979', '#4fe08a', 'liso', 'linhas', 'terminal', 'vivo', 'reto', 'barra'],
  ['Sala de guerra', '#ffbd73', 'radar', 'gasto', 'carga', 'normal', 'mira', 'inclinado'],
  ['Quarentena', '#ffd84a', 'perigo', 'limpo', 'carga', 'cinza', 'reto', 'barra'],
  ['Por dentro do capacete', '#3fd8ff', 'pontos', 'visor', 'cabine', 'normal', 'mira', 'pino'],
  ['Dentro do ninho', '#b8e04a', 'casulo', 'estatica', 'relatorio', 'vivo', 'curvo', 'losango'],
  ['Beco de estação', '#e08cff', 'chuva', 'brilho', 'cabine', 'vivo', 'chanfro', 'inclinado'],
  ['Diário de um morto', '#d8cdb0', 'liso', 'gasto', 'mao', 'cinza', 'curvo', 'pino'],
  ['Vazio absoluto', '#e8ecee', 'estrelas', 'limpo', 'painel', 'preto', 'reto', 'barra'],
  ['Alerta vermelho', '#ff5470', 'placas', 'linhas', 'terminal', 'vivo', 'chanfro', 'octogono'],
].map(([name = '', ...parts]) => ({
  name,
  values: Object.fromEntries(LOOK_FIELDS.map((id, index) => [id, parts[index] ?? ''])) as Record<
    LookField,
    string
  >,
}));

/** Atributos que a folha e as janelas dela recebem para ter a mesma cara. */
export interface Look {
  'data-tema': string;
  'data-fundo': string;
  'data-monitor': string;
  'data-letra': string;
  'data-tom': string;
  'data-corte': string;
  'data-marcador': string;
  style: CSSProperties;
}

/** Matiz e saturação (0 a 100) de uma cor `#rrggbb`, ou `null` se não for uma. */
export function tintOf(color: string): { hue: number; saturation: number } | null {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (!match) return null;
  const [r = 0, g = 0, b = 0] = match.slice(1).map((part) => parseInt(part, 16) / 255);
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  if (range === 0) return { hue: 0, saturation: 0 };
  const side =
    max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  const light = max - range / 2;
  return {
    hue: Math.round(side * 60),
    saturation: Math.round((range / (1 - Math.abs(2 * light - 1))) * 100),
  };
}

export function lookOf(values: SheetValues): Look {
  const color = textOf(values, 'cor');
  const tint = tintOf(color);
  return {
    'data-tema': textOf(values, 'tema') || 'cargueiro',
    'data-fundo': textOf(values, 'fundo') || 'grade',
    'data-monitor': textOf(values, 'monitor') || 'limpo',
    'data-letra': textOf(values, 'letra') || 'painel',
    'data-tom': textOf(values, 'tom') || 'normal',
    'data-corte': textOf(values, 'corte') || 'chanfro',
    'data-marcador': textOf(values, 'marcador') || 'octogono',
    style: tint
      ? ({
          '--h': tint.hue,
          // Cores vivas deixariam o fundo berrante: a folha fica com um tom mais calmo delas.
          '--sa': `${Math.min(46, Math.round(tint.saturation * 0.6))}%`,
          // Clareia o que é escuro demais para se ler no fundo preto.
          '--vc-acao': `oklch(from ${color} max(l, 0.74) c h)`,
        } as CSSProperties)
      : {},
  };
}
