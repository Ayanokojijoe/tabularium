/* Quem rola os dados: este aparelho ou, dentro do Tabularium, a mesa de dados da sessão. */
import { rola } from './calc';
export interface Rol {
  v: number;
  l: number[];
  n: number;
  x: { v: number; fora: boolean }[];
}
export type Rolador = (titulo: string, conta: string) => Promise<Rol | null>;
let fora: Rolador | null = null;
export const usaRolador = (f: Rolador | null) => {
  fora = f;
};
export const temMesa = () => !!fora;
export const rolaE = async (titulo: string, conta: string): Promise<Rol | null> => {
  if (fora)
    return fora(
      titulo,
      conta.replace(/−/g, '-').replace(/\s+/g, '').replace(/\+-/g, '-').toLowerCase(),
    );
  const r = rola(conta);
  return { ...r, x: r.l.map((v) => ({ v, fora: false })) };
};
