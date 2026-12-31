/* Símbolos escolhidos pela pessoa. */
export type Ks = 'm' | 'p' | 't';
export type Ms = 'v' | 'c' | 'o';
export interface Sb {
  o: string;
  v: string;
  q: Ms;
  r: number;
}
export type Sbs = Partial<Record<Ks, Sb>>;
