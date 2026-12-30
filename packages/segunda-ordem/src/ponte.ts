/* O que o app entrega à ficha: a barra dele, a ficha da pessoa e as fichas da mesa. */
import type { ReactNode } from 'react';
import type { C, F } from './tipos';
export interface DaMesa {
  id: string;
  f: F;
}
export interface Ponte {
  /** `ficha`: uma pessoa só. `mestre`: as criaturas e a mesa, com as fichas de quem joga. */
  modo: 'ficha' | 'mestre';
  voltar?: ReactNode;
  ferramentas?: ReactNode;
  menu?: ReactNode;
  /** Embaixo da folha: as anotações do app. */
  notas?: ReactNode;
  /** O nome que a pessoa já deu à ficha no app. */
  nome?: string;
  /** A ficha guardada. Vazia, abre o criador. */
  ficha?: F | null;
  aoMudar?: (f: F) => void;
  /** Fichas de quem está na campanha. */
  mesa?: DaMesa[];
  aoMudarMesa?: (id: string, f: F) => void;
  /** Leva criaturas para o combate do app. */
  aoLutar?: (l: C[]) => void;
}
