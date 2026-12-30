import { describe, expect, it } from 'vitest';
import { BASE_DO_GRAU, GRAUS, TIPOS_DE_AMEACA } from './ameacas';
import { geraAmeaca, geraPersona, NIVEIS_DE_PERSONA, type Sorte } from './gerador';
import { doTexto, emTexto, leAmeaca } from './guarda';
import ICONES from './icones';
import { PAPEIS } from './papeis';
import { contas } from './regras';

/** Uma sorte que sempre dá na mesma. */
const semente = (n: number): Sorte => {
  let agora = n + 1;
  return (teto) => {
    agora = (agora * 48271) % 2147483647;
    return agora % teto;
  };
};

describe('o gerador de NPC', () => {
  it('monta uma ficha que segue as regras do guia', () => {
    for (const papel of PAPEIS) {
      for (const [i, [nivel]] of NIVEIS_DE_PERSONA.entries()) {
        for (let vez = 0; vez < 20; vez++) {
          const f = geraPersona({ papel: papel.k, nivel }, semente(vez * 7 + i));
          const c = contas(f);
          expect(c.papel.k).toBe(papel.k);
          expect(c.pontos).toBe(10 + i * 3);
          expect(Object.keys(f.conh)).toHaveLength(Math.min(10, c.especialidades));
          expect(Object.keys(f.habsel)).toHaveLength(1 + i);
          expect(c.distribuido).toBe(c.limite);
          expect(c.usados).toBeLessThanOrEqual(c.espacos);
          expect(f.inv[0]).toMatchObject({ eq: true });
          expect(doTexto(emTexto(f), '')).toEqual(f);
        }
      }
    }
  });
});

describe('o gerador de Ameaça', () => {
  it('fica perto dos números do Grau, e a ficha guardada volta igual', () => {
    for (const g of GRAUS) {
      for (const tp of TIPOS_DE_AMEACA) {
        for (let vez = 0; vez < 20; vez++) {
          const b = geraAmeaca({ g, tp }, semente(vez * 13 + g));
          const base = BASE_DO_GRAU[g - 1];
          expect(b).toMatchObject({ g, tp, dif: base.dif });
          expect(Math.abs(b.lim - base.lim)).toBeLessThanOrEqual(Math.ceil(base.lim / 6));
          expect(b.ac.some(({ t, d }) => t === 'Ação' && /\dd\d/.test(d))).toBe(true);
          expect(b.ac.every(({ d }) => !d.includes('*'))).toBe(true);
          expect(ICONES[b.ic]).toBeTruthy();
          expect(leAmeaca(b)).toEqual(b);
        }
      }
    }
  });
  it('sem escolher, sorteia o Grau e o tipo', () => {
    const vistos = new Set(Array.from({ length: 200 }, () => geraAmeaca().g));
    expect(vistos.size).toBe(6);
  });
});
