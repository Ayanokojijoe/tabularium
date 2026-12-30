/* A cena: quem está nela, em que ordem, e de quem é a vez. */
import { contas } from './regras';
import type { Ameaca, Ficha, Mesa, NaCena } from './tipos';

export const MESA_VAZIA: Mesa = { ps: [], vez: 0, rod: 0, ini: 'fila' };

/** A fila arrumada à mão, ou quem tem mais Prontidão antes. */
export const ordemDaMesa = (mesa: Mesa): NaCena[] =>
  mesa.ini === 'pront' ? [...mesa.ps].sort((a, b) => b.pront - a.pront) : mesa.ps;

export const daAmeaca = (b: Ameaca, id: string, n = b.n): NaCena => {
  const { img: _foto, ...sem } = b;
  return {
    id,
    n,
    b: sem,
    pe: 0,
    lim: b.lim,
    prot: b.prot,
    protM: b.prot,
    pa: b.pa,
    paM: b.pa,
    pront: b.a.fuga,
    maz: [],
    ob: '',
  };
};
export const daFicha = (ficha: string, f: Ficha, id: string): NaCena => {
  const c = contas(f);
  return {
    id,
    n: f.nome || 'Sem nome',
    ficha,
    pe: c.pe,
    lim: Math.max(1, c.limite),
    prot: c.protecao,
    protM: c.protecao,
    pa: f.pa.c,
    paM: f.pa.m,
    pront: f.fuga,
    maz: [],
    ob: '',
  };
};

/** De pé: ainda não chegou ao limite de Estresse. */
export const dePe = ({ pe, lim }: NaCena) => pe < lim;

/** Muda quem está na cena sem trocar de quem é a vez. */
export function mudaCena(
  mesa: Mesa,
  muda: (ps: NaCena[]) => NaCena[],
  ini: Mesa['ini'] = mesa.ini,
): Mesa {
  const daVez = ordemDaMesa(mesa)[mesa.vez]?.id;
  const nova = { ...mesa, ini, ps: muda(mesa.ps) };
  const vez = ordemDaMesa(nova).findIndex(({ id }) => id === daVez);
  return { ...nova, vez: vez < 0 ? Math.max(0, Math.min(mesa.vez, nova.ps.length - 1)) : vez };
}

/** Sobe ou desce um lugar na fila. */
export const moveNaFila = (mesa: Mesa, id: string, passo: 1 | -1): Mesa =>
  mudaCena(mesa, (ps) => {
    const de = ps.findIndex((um) => um.id === id);
    const para = de + passo;
    if (de < 0 || para < 0 || para >= ps.length) return ps;
    const nova = [...ps];
    [nova[de], nova[para]] = [nova[para], nova[de]];
    return nova;
  });

/** Passa a vez para quem está de pé; os PA de quem começa o turno voltam ao máximo. */
export function passaVez(mesa: Mesa, pode: (pessoa: NaCena) => boolean): Mesa {
  const ordem = ordemDaMesa(mesa);
  if (!ordem.some(pode)) return mesa;
  let vez = mesa.rod ? mesa.vez : -1;
  let rod = mesa.rod || 1;
  do {
    vez++;
    if (vez >= ordem.length) {
      vez = 0;
      rod++;
    }
  } while (!pode(ordem[vez]));
  const daVez = ordem[vez].id;
  return {
    ...mesa,
    vez,
    rod,
    ps: mesa.ps.map((um) => (um.id === daVez ? { ...um, pa: um.paM } : um)),
  };
}
