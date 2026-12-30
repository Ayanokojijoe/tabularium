/* As formas da ficha. As chaves são as do arquivo JSON da ficha avulsa. */
export type Regiao = 'torso' | 'bdir' | 'besq' | 'pdir' | 'pesq';
export type Membro = Exclude<Regiao, 'torso'>;
/** `fuga` é a Prontidão. */
export type Atributo = 'carne' | 'forca' | 'fuga' | 'determinacao' | 'mente';
export type Zona = 'reduzida' | 'normal' | 'aumentada';

export type Habilidade = readonly [nome: string, texto: string];
export interface Papel {
  k: string;
  n: string;
  /** O limite de Estresse, antes de Carne ou Determinação. */
  lim: number;
  img: string;
  cor: string;
  x: string;
  at: string;
  esp: string[];
  ini: Habilidade;
  nota?: string;
  un: Habilidade[];
}
export interface Conhecimento {
  k: string;
  n: string;
  cor: string;
  x: string;
}
export interface Marca {
  k: string;
  n: string;
  x: string;
}
export interface Equipamento {
  n: string;
  /** Espaços. */
  esp: number;
  st: string;
  ef: string;
  img: string;
}
export interface Modificacao {
  n: string;
  em: string;
  ef: string;
  img: string;
}

export interface Item {
  n: string;
  t: number;
  /** Carregado: não ocupa espaço. */
  eq: boolean;
  ef: string;
  /** O desenho do catálogo, ou a foto da pessoa. */
  img: string;
  /** Durabilidade máxima e atual. */
  dm: number;
  dc: number;
  pros: boolean;
}
export interface Estresse {
  c: number;
  m: number;
  /** 1: perdeu o membro. */
  stage: number;
}
/** O que a pessoa mudou no tema. */
export interface Ajuste {
  /** Letra dos títulos e do texto. */
  ft?: string;
  fb?: string;
  /** Tamanho, em porcentagem. */
  tam?: number;
  /** Sem animação. */
  par?: boolean;
  /** Sem as faixas que correm. */
  fx?: boolean;
  /** Foto de fundo. */
  fun?: string;
}
export interface Ficha {
  nome: string;
  jogador: string;
  papel: string;
  motivacao: string;
  evolucoes: string;
  carne: number;
  forca: number;
  fuga: number;
  determinacao: number;
  mente: number;
  protbonus: number;
  menosreg: string;
  mazoutras: string;
  descricao: string;
  notas: string;
  estresse: Record<Regiao, Estresse>;
  conh: Record<string, boolean>;
  maz: Record<string, boolean>;
  fardos: Record<string, boolean>;
  habsel: Record<string, boolean>;
  pros: Partial<Record<Membro, string>>;
  habil: { n: string; e: string }[];
  inv: Item[];
  /** Quantas vezes ficou Fora de Ação. */
  foa: number;
  zona: Zona;
  pa: { c: number; m: number };
  /** Coragem e Velocidade à mão. Vazio: o valor da conta. */
  corOv: number | null;
  velOv: number | null;
  espbonus: number;
  portrait: string;
  tema: string;
  acc: string;
  aj: Ajuste;
}

export type TipoDeAcao = 'Ação' | 'Reação' | 'Passiva';
export interface AcaoDaAmeaca {
  n: string;
  t: TipoDeAcao;
  /** Quanto PE causa, em dados. */
  d: string;
  /** Alcance, em Casas. */
  al: string;
  /** O Conhecimento que o alvo testa. */
  te: string;
  x: string;
}
export interface Ameaca {
  id: string;
  n: string;
  /** De 1 a 6. */
  g: number;
  tp: string;
  x: string;
  ic: string;
  img?: string;
  a: Record<Atributo, number>;
  /** Limite de Estresse. */
  lim: number;
  prot: number;
  vel: number;
  pa: number;
  /** A dificuldade dos testes contra ela. */
  dif: Zona;
  esp: string[];
  ac: AcaoDaAmeaca[];
  /** Criada na mesa. */
  meu?: boolean;
}
/** Uma Persona guardada na mesa: NPC, ou ficha pronta. */
export interface Guardada {
  id: string;
  f: Ficha;
}
/** O que Quem Narra criou neste aparelho. */
export interface Criado {
  am: Ameaca[];
  fi: Guardada[];
}
export interface NaCena {
  id: string;
  n: string;
  b?: Ameaca | undefined;
  /** A ficha dona, de quem joga ou guardada na mesa. */
  ficha?: string | undefined;
  pe: number;
  lim: number;
  prot: number;
  protM: number;
  pa: number;
  paM: number;
  pront: number;
  maz: string[];
  ob: string;
}
export interface Mesa {
  ps: NaCena[];
  vez: number;
  rod: number;
  /** A ordem: a da fila, arrumada à mão, ou por Prontidão. */
  ini?: 'fila' | 'pront';
  /** Quem joga vê a ordem. */
  vis?: boolean;
  tema?: string;
}
export type DaMesa = Guardada;
export interface Saida {
  faces: number;
  valor: number;
}
export interface Rolagem {
  titulo: string;
  dados: Saida[];
  soma: number;
}
export interface Pedido {
  title: string;
  message?: string;
  confirmLabel?: string;
  danger?: boolean;
}
