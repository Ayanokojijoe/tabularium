import { describe, expect, it } from 'vitest';
import { AMEACAS } from './ameacas';
import {
  acomoda,
  alcanceDe,
  daAmeaca,
  daFicha,
  dePe,
  distancia,
  feridaDoNpc,
  golpeia,
  jogaNoPalco,
  MESA_VAZIA,
  moveNaFila,
  mudaCena,
  noPalco,
  ordemDaMesa,
  passaVez,
  poeAmeaca,
  poePersona,
  vaiPara,
} from './cena';
import { leMesa } from './guarda';
import { contas, divideLimite, fichaNova } from './regras';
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
const mesa = (...ps: NaCena[]): Mesa => ({ ...MESA_VAZIA, ini: 'fila', ps });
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

  it('sem fila à mão, vai pela Velocidade; no empate, Prontidão e depois a Persona', () => {
    const [bicho] = AMEACAS;
    const m = { ...MESA_VAZIA };
    const ps = [
      { ...daAmeaca(bicho, 'bicho'), vel: 3, pront: 2 },
      { ...um('a', 2), vel: 3 },
      { ...um('b', 4), vel: 3 },
      { ...um('c', 0), vel: 7 },
    ];
    expect(nomes({ ...m, ps })).toEqual(['c', 'b', 'a', 'bicho']);
  });

  it('a Proteção volta ao máximo só no turno de quem é', () => {
    const gasto = (id: string) => ({ ...um(id, 0), prot: 0, protM: 4 });
    const m = passaVez(mesa(gasto('a'), gasto('b')), dePe);
    expect(m.ps.map(({ prot }) => prot)).toEqual([4, 0]);
    expect(passaVez(m, dePe, () => 6).ps[1].prot).toBe(6);
  });

  it('põe no lugar escolhido, numera as iguais e não repete a Persona', () => {
    let m = poeAmeaca(MESA_VAZIA, AMEACAS[0], { lado: 1, lugar: 3 });
    m = poeAmeaca(m, AMEACAS[0]);
    expect(m.ps.map(({ n, lado, lugar }) => [n, lado, lugar])).toEqual([
      [AMEACAS[0].n, 1, 3],
      [`${AMEACAS[0].n} 2`, 1, 1],
    ]);
    const com = poePersona(m, 'x', fichaNova(), { lado: 0, lugar: 2 });
    expect(com.ps[2]).toMatchObject({ ficha: 'x', lado: 0, lugar: 2 });
    expect(poePersona(com, 'x', fichaNova())).toBe(com);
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

describe('o palco', () => {
  const lugares = (m: Mesa) => m.ps.map(({ id, lado, lugar }) => `${id}${lado}${lugar}`);
  const rato = (id: string) => daAmeaca(AMEACAS[0], id);

  it('dá um lugar a cada um, do lado dele, e o quinto espera na reserva', () => {
    const m = mudaCena(mesa(), () => [
      um('a', 1),
      rato('r'),
      ...['b', 'c', 'd', 'e'].map((id) => um(id, 1)),
    ]);
    expect(lugares(m)).toEqual(['a01', 'r11', 'b02', 'c03', 'd04', 'e00']);
    expect(acomoda(m.ps)).toBe(m.ps);
    // Saiu alguém: ninguém anda sozinho.
    expect(lugares(mudaCena(m, (ps) => ps.filter(({ id }) => id !== 'a')))).toEqual([
      'r11',
      'b02',
      'c03',
      'd04',
      'e00',
    ]);
  });

  it('anda trocando com quem está no lugar', () => {
    const m = mudaCena(mesa(), () => [um('a', 1), um('b', 1), rato('r')]);
    expect(lugares(vaiPara(m, 'b', 1))).toEqual(['a02', 'b01', 'r11']);
    expect(lugares(vaiPara(m, 'a', 4))).toEqual(['a04', 'b02', 'r11']);
    expect(lugares(vaiPara(m, 'a', 0))).toEqual(['a00', 'b02', 'r11']);
    // Do outro lado, quem estava no lugar vai para a reserva.
    expect(lugares(vaiPara(m, 'a', 1, 1))).toEqual(['a11', 'b02', 'r10']);
    expect(vaiPara(m, 'a', 9)).toBe(m);
  });

  it('conta as Casas entre as fileiras e lê o alcance das armas', () => {
    expect(distancia({ lado: 0, lugar: 1 }, { lado: 1, lugar: 1 })).toBe(1);
    expect(distancia({ lado: 0, lugar: 3 }, { lado: 1, lugar: 2 })).toBe(2);
    expect(distancia({ lado: 0, lugar: 4 }, { lado: 0, lugar: 2 })).toBe(2);
    expect(['1', '1/3', 'todos', ''].map(alcanceDe)).toEqual([1, 3, Infinity, Infinity]);
  });

  it('o golpe tira Proteção, e só causa PE quando ela acaba', () => {
    let m = mudaCena(mesa(), () => [um('a', 1), { ...rato('r'), prot: 3, lim: 4 }]);
    m = golpeia(m, 'r', { prot: 2, pe: 5, de: 'a' });
    expect(m.ps[1]).toMatchObject({ prot: 1, pe: 0 });
    expect(m.lance).toMatchObject({ n: 1, t: 'protecao', x: '−2 Prot.' });
    m = golpeia(m, 'r', { prot: 1, pe: 5, de: 'a' });
    expect(m.ps[1]).toMatchObject({ prot: 0, pe: 4 });
    expect(m.lance).toMatchObject({ n: 2, t: 'dano' });
    expect(dePe(m.ps[1])).toBe(false);
  });

  it('quem joga anda e fere com a Persona dele, e só enquanto o palco está à vista', () => {
    const f = { ...fichaNova(), nome: 'Ana' };
    const m = {
      ...mudaCena(mesa(), () => [daFicha('ficha', f, 'a'), rato('r'), daFicha('outra', f, 'b')]),
      vis: true,
    };
    expect(jogaNoPalco(m, 'ficha', { t: 'mover', lugar: 3 }).ps[0].lugar).toBe(3);
    expect(jogaNoPalco(m, 'ficha', { t: 'ferir', para: 'r', prot: 99, pe: 2 }).ps[1]).toMatchObject(
      {
        prot: 0,
        pe: 2,
      },
    );
    const noOutro = { t: 'ferir', para: 'b', prot: 1, pe: 2 } as const;
    expect(jogaNoPalco(m, 'ficha', noOutro, ['ficha', 'outra'])).toBe(m);
    // Um NPC com ficha pode ser alvo: o PE vai para ela.
    const depois = jogaNoPalco(m, 'ficha', noOutro, ['ficha']);
    const npc = feridaDoNpc(depois, noOutro, [{ id: 'outra', f: divideLimite(f) }]);
    expect(npc && contas(npc.f).pe).toBe(2);
    expect(feridaDoNpc(depois, noOutro, [])).toBeUndefined();
    expect(jogaNoPalco(m, 'de fora', { t: 'mover', lugar: 3 })).toBe(m);
    const escondido = { ...m, vis: false };
    expect(jogaNoPalco(escondido, 'ficha', { t: 'mover', lugar: 3 })).toBe(escondido);
  });

  it('mostra os números da ficha, e a mesa guardada volta igual', () => {
    const f = {
      ...fichaNova(),
      nome: 'Ana',
      pa: { c: 2, m: 5 },
      corpo: 'data:image/webp;base64,AA',
    };
    const m = mudaCena({ ...mesa(), rod: 1, ini: 'vel', fundo: 'tunel' }, () => [
      daFicha('ficha', f, 'a'),
      rato('r'),
    ]);
    const { quem, vez } = noPalco(m, [{ id: 'ficha', f }], []);
    // O rato é mais veloz.
    expect(quem.map(({ id }) => id)).toEqual(['r', 'a']);
    expect(vez).toBe('r');
    expect(quem[1]).toMatchObject({ n: 'Ana', pa: { v: 2, m: 5 }, corpo: f.corpo, ic: 'quem_age' });
    const lida = leMesa(JSON.parse(JSON.stringify(m)));
    expect(lugares(lida)).toEqual(lugares(m));
    expect(lida).toMatchObject({ ini: 'vel', fundo: 'tunel' });
  });
});
