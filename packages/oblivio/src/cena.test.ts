import { describe, expect, it } from 'vitest';
import { AMEACAS } from './ameacas';
import { daAmeaca, dePe, MESA_VAZIA, moveNaFila, mudaCena, ordemDaMesa, passaVez } from './cena';
import type { Mesa, NaCena } from './tipos';

const um = (id: string, pront: number, pe = 0): NaCena => ({
  id,
  n: id,
  pe,
  lim: 10,
  prot: 0,
  protM: 0,
  pa: 2,
  paM: 5,
  pront,
  maz: [],
  ob: '',
});
const mesa = (...ps: NaCena[]): Mesa => ({ ...MESA_VAZIA, ps });
const nomes = (m: Mesa) => ordemDaMesa(m).map(({ id }) => id);

describe('a cena', () => {
  const gente = mesa(um('a', 1), um('b', 5), um('c', 3));

  it('segue a fila arrumada à mão, ou a maior Prontidão', () => {
    expect(nomes(gente)).toEqual(['a', 'b', 'c']);
    expect(nomes(moveNaFila(gente, 'c', -1))).toEqual(['a', 'c', 'b']);
    expect(nomes(moveNaFila(gente, 'a', -1))).toEqual(['a', 'b', 'c']);
    expect(nomes({ ...gente, ini: 'pront' })).toEqual(['b', 'c', 'a']);
  });

  it('passa a vez, devolve os PA de quem começa e pula quem caiu', () => {
    let m = passaVez(mesa(um('a', 1), um('b', 5, 10), um('c', 3)), dePe);
    expect([m.rod, m.vez, m.ps[0].pa, m.ps[2].pa]).toEqual([1, 0, 5, 2]);
    m = passaVez(m, dePe);
    expect([m.rod, m.vez, m.ps[2].pa]).toEqual([1, 2, 5]);
    m = passaVez(m, dePe);
    expect([m.rod, m.vez]).toEqual([2, 0]);
    const caida = mesa(um('a', 1, 10));
    expect(passaVez(caida, dePe)).toBe(caida);
  });

  it('mexer na cena não troca de quem é a vez', () => {
    const naVezDoC = { ...gente, rod: 1, vez: 2 };
    expect(mudaCena(naVezDoC, (ps) => ps.slice(1)).vez).toBe(1);
    expect(moveNaFila(naVezDoC, 'c', -1).vez).toBe(1);
    expect(mudaCena(naVezDoC, (ps) => ps, 'pront').vez).toBe(1);
  });
});

describe('as Ameaças prontas', () => {
  it('têm id próprio, ação e números para a cena', () => {
    expect(new Set(AMEACAS.map(({ id }) => id)).size).toBe(AMEACAS.length);
    for (const b of AMEACAS) {
      expect(b.ac.length).toBeGreaterThan(0);
      expect(daAmeaca(b, 'x')).toMatchObject({ n: b.n, lim: b.lim, prot: b.prot, pe: 0 });
    }
  });
});
