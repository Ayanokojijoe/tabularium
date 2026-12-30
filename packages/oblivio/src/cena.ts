/* A cena: quem está nela, em que ordem, e de quem é a vez. */
import { COR_DO_GRAU } from './ameacas';
import { dado } from './dados';
import { acumula } from './automacao';
import { contas, novoId, partesDe, torsoCheio } from './regras';
import { MAZELAS } from './textos';
import type {
  Ameaca,
  CenaNoPalco,
  Ficha,
  Figurante,
  Guardada,
  Jogada,
  Lado,
  Lance,
  Mesa,
  NaCena,
} from './tipos';

export const MESA_VAZIA: Mesa = { ps: [], vez: 0, rod: 0, ini: 'vel', vis: true };

/** Uma Persona, no empate, age antes de uma Ameaça. */
const personaAntes = (a: NaCena, b: NaCena) => Number(!!a.b) - Number(!!b.b);
/** Quem tem mais Velocidade, e no empate Prontidão, antes; ou só Prontidão; ou a fila à mão. */
export function ordemDaMesa({ ini, ps }: Mesa): NaCena[] {
  if (ini === 'pront') return [...ps].sort((a, b) => b.pront - a.pront || personaAntes(a, b));
  if (ini === 'fila') return ps;
  return [...ps].sort(
    (a, b) => (b.vel ?? 0) - (a.vel ?? 0) || b.pront - a.pront || personaAntes(a, b),
  );
}

/** Lugares de cada lado do palco. O 1 é o da frente. */
export const LUGARES = 4;
export const ladoDe = ({ lado, b }: Pick<NaCena, 'lado' | 'b'>): Lado => lado ?? (b ? 1 : 0);

/** Dá o primeiro lugar livre do lado a quem ainda não tem um. Sem lugar, vai para a reserva. */
export function acomoda(ps: NaCena[]): NaCena[] {
  const ocupados = new Set<string>();
  const cheio = ps.map((um) => {
    const lado = ladoDe(um);
    const chave = `${lado}${um.lugar}`;
    const vale = !um.lugar || !ocupados.has(chave);
    if (um.lugar && vale) ocupados.add(chave);
    return vale && um.lado === lado ? um : { ...um, lado, lugar: vale ? um.lugar : undefined };
  });
  if (cheio.every((um, i) => um === ps[i] && um.lugar !== undefined)) return ps;
  return cheio.map((um) => {
    if (um.lugar !== undefined) return um;
    const livre = [1, 2, 3, 4].find((lugar) => !ocupados.has(`${um.lado}${lugar}`)) ?? 0;
    if (livre) ocupados.add(`${um.lado}${livre}`);
    return { ...um, lugar: livre };
  });
}

/** Vai para um lugar do lado. Quem estava nele vai para o de quem chegou. */
export function vaiPara(mesa: Mesa, id: string, lugar: number, lado?: Lado): Mesa {
  const quem = mesa.ps.find((um) => um.id === id);
  if (!quem || lugar < 0 || lugar > LUGARES) return mesa;
  const para = lado ?? ladoDe(quem);
  const troca = para === ladoDe(quem) ? (quem.lugar ?? 0) : 0;
  if (troca === lugar && para === ladoDe(quem)) return mesa;
  return {
    ...mesa,
    ps: mesa.ps.map((um) =>
      um.id === id
        ? { ...um, lado: para, lugar }
        : lugar > 0 && ladoDe(um) === para && um.lugar === lugar
          ? { ...um, lugar: troca }
          : um,
    ),
  };
}

type NoLugar = Pick<Figurante, 'lado' | 'lugar'>;
/** Em Casas. No outro lado, conta da frente da fila do alvo, esteja onde estiver quem ataca. */
export const distancia = (a: NoLugar, b: NoLugar) =>
  a.lado === b.lado ? Math.abs(a.lugar - b.lugar) : b.lugar;
/** O maior alcance que o texto diz (`1/3` é 3). Sem número, chega em qualquer um. */
export const alcanceDe = (texto: string) => {
  const numeros = texto.match(/\d+/g)?.map(Number) ?? [];
  return numeros.length ? Math.max(...numeros) : Infinity;
};

export const daAmeaca = (b: Ameaca, id: string, n = b.n): NaCena => {
  const { img: _foto, corpo: _corpo, ...sem } = b;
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
    vel: b.vel,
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
    lim: Math.max(1, c.total),
    prot: c.protecao,
    protM: c.protecao,
    pa: f.pa.c,
    paM: f.pa.m,
    pront: f.fuga,
    vel: c.velocidade,
    maz: [],
    ob: '',
  };
};

/** Quem tem ficha aparece com os números que estão nela agora. */
export function comFicha(um: NaCena, f: Ficha | undefined): NaCena {
  if (!f) return um;
  const c = contas(f);
  return {
    ...um,
    n: f.nome || um.n,
    pe: c.pe,
    lim: Math.max(1, c.distribuido + c.extra || c.total),
    fora: torsoCheio(f),
    protM: c.protecao,
    pa: f.pa.c,
    paM: f.pa.m,
    maz: MAZELAS.filter(({ k }) => f.maz[k]).map(({ n }) => n),
  };
}

/** De pé: ainda não chegou ao limite de Estresse, nem encheu o torso. */
export const dePe = ({ pe, lim, fora }: NaCena) => pe < lim && !fora;

/** Muda quem está na cena sem trocar de quem é a vez. */
export function mudaCena(
  mesa: Mesa,
  muda: (ps: NaCena[]) => NaCena[],
  ini: Mesa['ini'] = mesa.ini,
): Mesa {
  const daVez = ordemDaMesa(mesa)[mesa.vez]?.id;
  const nova = { ...mesa, ini, ps: acomoda(muda(mesa.ps)) };
  const vez = ordemDaMesa(nova).findIndex(({ id }) => id === daVez);
  return { ...nova, vez: vez < 0 ? Math.max(0, Math.min(mesa.vez, nova.ps.length - 1)) : vez };
}

export interface Onde {
  lado: Lado;
  lugar: number;
}
/** Põe uma Ameaça na cena. A segunda igual ganha um número no nome. */
export const poeAmeaca = (mesa: Mesa, b: Ameaca, onde?: Onde): Mesa => {
  const iguais = mesa.ps.filter((um) => um.b?.n === b.n).length;
  return mudaCena(mesa, (ps) => [
    ...ps,
    { ...daAmeaca(b, novoId(), iguais ? `${b.n} ${iguais + 1}` : b.n), ...onde },
  ]);
};
/** Põe uma Persona na cena, uma vez só. */
export const poePersona = (mesa: Mesa, ficha: string, f: Ficha, onde?: Onde): Mesa =>
  mesa.ps.some((um) => um.ficha === ficha)
    ? mesa
    : mudaCena(mesa, (ps) => [...ps, { ...daFicha(ficha, f, novoId()), ...onde }]);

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

/** O turno começa: os PA e a Proteção voltam ao máximo. */
export const comecaVez = (
  mesa: Mesa,
  id: string,
  cheia: (pessoa: NaCena) => number = ({ protM }) => protM,
): Mesa => ({
  ...mesa,
  ps: mesa.ps.map((um) =>
    um.id === id ? { ...um, pa: um.paM, prot: Math.max(um.prot, cheia(um)) } : um,
  ),
});

/** Passa a vez para quem está de pé. `cheia` diz a Proteção de quem tem ficha. */
export function passaVez(
  mesa: Mesa,
  pode: (pessoa: NaCena) => boolean,
  cheia?: (pessoa: NaCena) => number,
): Mesa {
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
  return comecaVez({ ...mesa, vez, rod }, ordem[vez].id, cheia);
}

/** Conta o que houve, para o palco mostrar. */
export const comLance = (mesa: Mesa, lance: Omit<Lance, 'n'>): Mesa => ({
  ...mesa,
  lance: { ...lance, n: (mesa.lance?.n ?? 0) + 1 },
});

/** Tira Proteção e causa PE em quem não tem ficha. O PE só entra se a Proteção acabou. */
export function golpeia(
  mesa: Mesa,
  para: string,
  { prot, pe, de }: { prot: number; pe: number; de?: string },
): Mesa {
  const alvo = mesa.ps.find((um) => um.id === para);
  if (!alvo || (!prot && !pe)) return mesa;
  const resta = Math.max(0, alvo.prot - prot);
  const sofre = resta ? 0 : Math.min(pe, alvo.lim - alvo.pe);
  const tira = alvo.prot - resta;
  const x = [tira && `−${tira} Prot.`, !resta && pe && `${pe} PE`].filter(Boolean).join(' · ');
  return comLance(
    {
      ...mesa,
      ps: mesa.ps.map((um) =>
        um.id === para ? { ...um, prot: resta, pe: um.pe + Math.max(0, sofre) } : um,
      ),
    },
    { de, para, x: x || 'Aparou', t: !resta && pe ? 'dano' : tira ? 'protecao' : 'nada' },
  );
}

/** O que alguém fez pela ficha dele, no palco. */
export function jogaNoPalco(
  mesa: Mesa,
  ficha: string,
  jogada: Jogada,
  /** As fichas de quem joga. */
  deQuemJoga: readonly string[] = [],
): Mesa {
  const quem = mesa.ps.find((um) => um.ficha === ficha);
  if (!quem || !mesa.vis) return mesa;
  if (jogada.t === 'mover') return vaiPara(mesa, quem.id, jogada.lugar);
  const alvo = mesa.ps.find(({ id }) => id === jogada.para);
  // Em quem joga, quem causa PE é Quem Narra, que escolhe a região.
  return !alvo || (alvo.ficha && deQuemJoga.includes(alvo.ficha))
    ? mesa
    : golpeia(mesa, alvo.id, { ...jogada, de: quem.id });
}

/** O PE da jogada na ficha do NPC atingido, numa região sorteada. `mesa` é a de depois do golpe. */
export function feridaDoNpc(
  mesa: Mesa,
  jogada: Jogada,
  npcs: readonly Guardada[],
): Guardada | undefined {
  if (jogada.t !== 'ferir' || !jogada.pe) return undefined;
  const alvo = mesa.ps.find(({ id }) => id === jogada.para);
  const npc = alvo && !alvo.prot ? npcs.find(({ id }) => id === alvo.ficha) : undefined;
  if (!npc) return undefined;
  const partes = partesDe(npc.f);
  return { ...npc, f: acumula(npc.f, partes[dado(partes.length) - 1].k, jogada.pe) };
}

/** A cena no palco, com os números. */
export function noPalco(
  mesa: Mesa,
  fichas: readonly Guardada[],
  criadas: readonly Ameaca[],
): CenaNoPalco {
  const ordem = ordemDaMesa(mesa);
  return {
    rod: mesa.rod,
    vez: mesa.rod ? (ordem[mesa.vez]?.id ?? null) : null,
    fundo: mesa.fundo ?? '',
    lance: mesa.lance,
    quem: ordem.map((cada): Figurante => {
      const f = fichas.find(({ id }) => id === cada.ficha)?.f;
      const um = comFicha(cada, f);
      const criada = um.b && criadas.find(({ id }) => id === um.b?.id);
      const papel = f && contas(f).papel;
      return {
        id: um.id,
        n: um.n,
        lado: ladoDe(um),
        lugar: um.lugar ?? 0,
        ic: papel?.k ?? um.b?.ic ?? 'pessoa',
        cor: papel?.cor ?? (um.b ? COR_DO_GRAU[um.b.g - 1] : '#8d8577'),
        corpo: um.corpo ?? f?.corpo ?? criada?.corpo,
        foto: f?.portrait || criada?.img,
        vira: um.vira,
        ficha: um.ficha,
        pe: { v: um.pe, m: um.lim },
        prot: { v: um.prot, m: Math.max(um.prot, um.protM) },
        pa: { v: um.pa, m: um.paM },
        aberto: um.prot === 0,
        caiu: !dePe(um),
        maz: um.maz,
      };
    }),
  };
}
