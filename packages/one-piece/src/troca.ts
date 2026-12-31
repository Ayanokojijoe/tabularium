/* Tradução entre esta ficha e os campos do sistema One Piece do Tabularium. */
import { ABS, CAMS, COND, DEFS, INDS, PERS, TREI, XPS } from './dados';
import {
  atkA,
  atT,
  conserta,
  crT,
  dadoA,
  danA,
  desl,
  inic,
  md,
  peM,
  puM,
  pvM,
  resT,
  sn,
  uid,
  val,
  vazia,
  patente,
  type Bx,
  type S,
} from './calc';
import { acheC } from './catal';
import { TECS } from './tecs';
export type Prim = number | string | boolean | string[];
export interface Item {
  id: string;
  values: Record<string, Prim>;
}
export interface Rec {
  current: number;
  max?: number;
  temp?: number;
}
export type Val = Prim | Rec | Item[];
export type Vals = Record<string, Val | undefined>;
export const FOLHA = 'folha',
  PARTES = 8,
  TAM = 9000;
const inv = (o: Record<string, string>) =>
  Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a]));
const RAC: Record<string, string> = {
  anao: 'anao',
  celestial: 'celestial',
  gigante: 'gigante',
  hpeixe: 'homem_peixe',
  humano: 'humano',
  kuja: 'kuja',
  lunariano: 'lunariano',
  meio: 'meio_homem_peixe',
  mink: 'mink',
  sireno: 'sireno',
};
const EST: Record<string, string> = {
  atirador: 'atirador',
  carateca: 'carateca',
  ciborgue: 'ciborgue',
  espadachim: 'espadachim',
  oni: 'guerreiro_oni',
  guerrilheiro: 'guerrilheiro',
  lutador: 'lutador',
  ninja: 'ninja',
  okama: 'okama',
  rokushiki: 'rokushiki',
};
const FRU: Record<string, string> = {
  '': 'nenhuma',
  par: 'paramecia',
  log: 'logia',
  zoa: 'zoan',
  anc: 'zoan_ancestral',
  mit: 'zoan_mitica',
};
const RAI = inv(RAC),
  ESI = inv(EST),
  FRI = inv(FRU) as Record<string, S['fru']['t']>;
const plano = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const PER: Record<string, string> = Object.fromEntries(PERS.map((p) => [p.k, plano(p.n)]));
const CONDN = [
    'amedrontado',
    'atordoado',
    'caido',
    'cego',
    'doente',
    'enfraquecido',
    'incapacitado',
    'inconsciente',
    'paralisado',
    'queimado',
    'sangramento',
    'sonolento',
    'sufocado',
    'surdo',
  ],
  CONDI: Record<string, string> = Object.fromEntries(Object.keys(COND).map((n) => [plano(n), n]));
const nu = (v: Val | undefined, d = 0) => (typeof v === 'number' ? v : d),
  tx = (v: Val | undefined) => (typeof v === 'string' ? v : ''),
  li = (v: Val | undefined) =>
    Array.isArray(v) ? (v.filter((x) => x && typeof x === 'object') as Item[]) : [],
  rc = (v: Val | undefined): Rec =>
    v && typeof v === 'object' && 'current' in v ? v : { current: 0 };
const lim = (n: number, a: number, b: number) => Math.max(a, Math.min(b, Math.round(n)));
/** Imagens pesadas não cabem na sessão: ficam só no aparelho. O retrato vai pelo do Tabularium. */
export const semImg = (s: S): S => {
  const { img: _f, ...fru } = s.fru,
    { img: _t, ...tema } = s.tema;
  void _f;
  void _t;
  return { ...s, img: '', fru, tema };
};
const FORA = new Set(['v', 'nome', 'img', 'bx']);
/** Cada parte da ficha vira um item, para duas pessoas mexerem em partes diferentes sem se atrapalhar. */
export const guarda = (s: S): Item[] => {
  const z = vazia() as unknown as Record<string, unknown>,
    q = semImg({ ...s, reg: s.reg.slice(0, 40) }) as unknown as Record<string, unknown>;
  return Object.keys(q)
    .filter((k) => !FORA.has(k) && (k === 'lado' || JSON.stringify(q[k]) !== JSON.stringify(z[k])))
    .sort()
    .map((k) => {
      const t = JSON.stringify(q[k]),
        values: Record<string, Prim> = {};
      for (let i = 0; i < PARTES && i * TAM < t.length; i++)
        values[`p${i}`] = t.slice(i * TAM, (i + 1) * TAM);
      return { id: k, values };
    });
};
const abreF = (l: Item[]): Record<string, unknown> => {
  const o: Record<string, unknown> = {};
  for (const it of l) {
    let t = '';
    for (let i = 0; i < PARTES; i++) t += tx(it.values[`p${i}`]);
    try {
      o[it.id] = JSON.parse(t);
    } catch {
      /* parte incompleta: fica o padrão */
    }
  }
  return o;
};
/** Ficha antiga do Tabularium, que ainda não tem as partes guardadas. */
const antiga = (q: Vals): S => {
  const s = vazia(),
    n = (l: Item, k: string) => tx(l.values[k]),
    nota: string[] = [];
  s.epi = tx(q.epiteto);
  s.rec = nu(q.recompensa);
  s.band = tx(q.bando);
  s.fun = tx(q.funcao);
  s.nv = lim(nu(q.nivel, 1), 1, 20);
  s.xp = Math.max(nu(q.xp), XPS[s.nv - 1]);
  s.rc = RAI[tx(q.raca)] ?? '';
  s.est = ESI[tx(q.estilo)] ?? '';
  s.pf = tx(q.profissao);
  s.bs = ABS.map((a) => lim(nu(q[a.k], 10), 1, 30));
  s.rs = ABS.map((a) => a.k).filter((k) => q[`prof_res_${k}`] === true);
  s.ps = PERS.map((p) => p.k).filter((k) => q[`prof_${PER[k]}`] === true);
  for (const w of li(q.ataques)) {
    const d = /^\s*(\d*d\d+)\s*([+-]\s*\d+)?/i.exec(n(w, 'dano')),
      x: S['ws'][0] = {
        id: uid(),
        n: n(w, 'nome') || 'Ataque',
        d: d?.[1] ?? '1d4',
        t: n(w, 'detalhe').split(',')[0].slice(0, 40),
        a: 'f',
        al: n(w, 'detalhe').split(',').slice(1).join(',').trim().slice(0, 40),
        x: '',
        pr: true,
        b: 0,
      },
      a = nu(w.values.bonus);
    x.a = atkA(s, { ...x, a: 'd' }) === a ? 'd' : 'f';
    x.b = lim(a - atkA(s, x), -20, 30);
    const dn = +(d?.[2]?.replace(/\s/g, '') ?? 0) - danA(s, x);
    if (dn) x.x = `O dano anotado era ${n(w, 'dano')}`;
    s.ws.push(x);
  }
  for (const i of li(q.equipamentos))
    s.eq.push({
      id: uid(),
      n: n(i, 'nome'),
      q: nu(i.values.qtd, 1),
      x: [nu(i.values.peso) ? `${nu(i.values.peso)} kg` : '', n(i, 'descricao')]
        .filter(Boolean)
        .join('. '),
    });
  for (const t of li(q.tecnicas)) {
    const a = TECS.find((z) => plano(z[2]) === plano(n(t, 'nome')));
    if (a) s.tec.push(a[2]);
    else
      s.car.push({
        id: uid(),
        n: n(t, 'nome'),
        x: [
          `Técnica${n(t, 'fonte') === 'fruta' ? ' da fruta' : ''}, custo ${nu(t.values.custo)}`,
          ...Object.entries(t.values)
            .filter(
              ([k, v]) =>
                !['nome', 'fonte', 'custo', 'grau'].includes(k) && typeof v === 'string' && v,
            )
            .map(([, v]) => v as string),
        ].join('. '),
      });
  }
  for (const c of li(q.caracteristicas))
    s.car.push({ id: uid(), n: n(c, 'nome'), x: n(c, 'descricao') });
  for (const c of li(q.pericias_especiais))
    s.car.push({
      id: uid(),
      n: n(c, 'nome'),
      x: [
        `Perícia da profissão${nu(c.values.bonus) ? `, ${sn(nu(c.values.bonus))}` : ''}`,
        n(c, 'descricao'),
      ]
        .filter(Boolean)
        .join('. '),
    });
  const trz = (k: 'ind' | 'def' | 'tre', l: Item[], ach: (t: string) => string | undefined) => {
    for (const c of l) {
      const nm = n(c, 'nome'),
        a = ach(plano(nm));
      if (!nm) continue;
      if (!a) s.cri[k].push([nm.slice(0, 90), n(c, 'descricao')]);
      s[k].push(a ?? nm.slice(0, 90));
    }
  };
  trz('ind', li(q.individualidades), (t) => INDS.find((z) => plano(z[0]) === t)?.[0]);
  trz('def', li(q.defeitos), (t) => DEFS.find((z) => plano(z) === t));
  trz('tre', li(q.treinamentos), (t) => TREI.find((z) => plano(z[0]) === t)?.[0]);
  s.son = tx(q.sonho);
  {
    const c = tx(q.caminho),
      a = c ? CAMS.find((z) => plano(z[1]) === plano(c)) : undefined;
    if (c && !a) s.cri.cam.push([c.slice(0, 90), '']);
    s.cam = a?.[0] ?? c.slice(0, 90);
  }
  s.cod = tx(q.codigo_honra);
  s.mae = tx(q.maestria);
  s.ber = nu(q.dinheiro);
  s.fru.t = FRI[tx(q.akuma_tipo)] ?? '';
  s.fru.n = tx(q.akuma_nome);
  s.fru.x = tx(q.akuma_descricao).slice(0, 400);
  if (tx(q.akuma_descricao).length > 400)
    nota.push(`${s.fru.n || 'Akuma no Mi'}: ${tx(q.akuma_descricao)}`);
  s.hk = {
    ...s.hk,
    arm: lim(nu(q.haki_armamento), 0, 10),
    obs: lim(nu(q.haki_observacao), 0, 10),
    rei: lim(nu(q.haki_rei), 0, 6),
  };
  s.reiT = q.haki_rei_desperto === true;
  s.nota = nota.join('\n\n');
  s.pex = nu(q.pe_bonus);
  s.pux = nu(q.pu_bonus);
  s.crx = 0;
  s.crx = nu(q.cr_bonus) + 10 + md(s, 'des') - crT(s);
  s.dsx = nu(q.deslocamento, 9) - desl({ ...s, ex: 0, dsx: 0 });
  const m = rc(q.pv).max ?? 0;
  if (m > 0 && s.est) s.pvm = m;
  s.tema = { k: 'madrugada' };
  return s;
};
/** O que tem campo próprio lá pode ter mudado por fora (o dano do combate, o descanso): vale o de lá. */
export const importa = (q: Vals, nome: string, img: string): S => {
  const l = li(q[FOLHA]),
    velha = !l.length,
    o = velha ? antiga(q) : ({ ...vazia(), ...abreF(l) } as S),
    s = conserta(o) ?? vazia();
  s.nome = nome;
  s.img = img;
  const pv = rc(q.pv),
    pe = rc(q.pe),
    pu = rc(q.pu),
    dv = rc(q.dados_vida);
  s.pv = Math.max(0, pv.current);
  s.pvt = Math.max(0, pv.temp ?? 0);
  s.pe = Math.max(0, pe.current);
  s.pet = Math.max(0, pe.temp ?? 0);
  s.pu = Math.max(0, pu.current);
  s.put = Math.max(0, pu.temp ?? 0);
  s.dv = lim(dv.current, 0, 20);
  s.ex = lim(nu(q.exaustao), 0, 6);
  if (velha && !s.fru.t && !pu.current) s.pu = puM(s);
  if (!velha) {
    s.xp = nu(q.xp, s.xp);
    s.nv = lim(nu(q.nivel, s.nv), 1, 20);
    s.rec = nu(q.recompensa, s.rec);
    if (s.ber >= 0 || nu(q.dinheiro) > 0) s.ber = nu(q.dinheiro, s.ber);
  }
  const cs = Array.isArray(q.condicoes)
    ? (q.condicoes as string[]).filter((c) => typeof c === 'string')
    : null;
  if (cs)
    s.cond = [
      ...s.cond.filter((c) => !CONDN.includes(plano(c)) || cs.includes(plano(c))),
      ...cs
        .map((c) => CONDI[c] ?? c[0].toUpperCase() + c.slice(1))
        .filter((c) => !s.cond.includes(c)),
    ];
  return s;
};
const acheTr = (s: S, k: 'ind' | 'def' | 'tre', n: string) => acheC(s, k, n)?.x ?? '',
  it = (id: string, values: Record<string, Prim>): Item => ({ id, values }),
  nome = (l: string[], t: (n: string) => string): Item[] =>
    l.slice(0, 30).map((n, i) => it(`i${i}`, { nome: n, descricao: t(n) }));
export const exporta = (s0: S): Record<string, Val> => {
  const { bx: _b, ...r } = s0;
  void _b;
  const s = r as S,
    dm = md(s, 'des'),
    t = FRU[s.fru.t] ?? 'nenhuma',
    o: Record<string, Val> = {
      epiteto: s.epi,
      recompensa: Math.max(0, Math.round(s.rec)),
      bando: s.lado === 'm' ? s.uni || 'Marinha' : s.band,
      funcao: s.lado === 'm' ? [patente(s).n, s.fun].filter(Boolean).join(', ') : s.fun,
      nivel: s.nv,
      xp: Math.max(0, Math.round(s.xp)),
      raca: RAC[s.rc] ?? '',
      estilo: EST[s.est] ?? '',
      profissao: s.pf === 'nenhuma' ? '' : s.pf,
      pv: { current: s.pv, max: pvM(s), ...(s.pvt ? { temp: s.pvt } : {}) },
      pe_bonus: peM(s) - 2 * s.nv,
      pe: { current: s.pe, ...(s.pet ? { temp: s.pet } : {}) },
      akuma_tipo: t,
      pu_bonus: puM(s) - (t === 'nenhuma' ? 0 : 2 * s.nv),
      pu: { current: s.pu, ...(s.put ? { temp: s.put } : {}) },
      dados_vida: { current: s.dv },
      cr_bonus: crT(s) - 10 - dm,
      iniciativa_bonus: inic(s) - dm,
      deslocamento: Math.max(0, desl(s)),
      exaustao: s.ex,
      condicoes: CONDN.filter((c) => s.cond.some((q) => plano(q) === c)),
      atributo_tecnica: atT(s) === 'con' ? 'for' : atT(s),
      akuma_nome: s.fru.n,
      akuma_descricao: [s.fru.x, ...s.fru.p.map((p) => `${p[0]}: ${p[1]}`)]
        .filter(Boolean)
        .join('\n')
        .slice(0, 9000),
      haki_armamento: s.hk.arm,
      haki_observacao: s.hk.obs,
      haki_rei_desperto: s.reiT,
      haki_rei: s.hk.rei,
      sonho: s.son,
      caminho: s.cam ? (acheC(s, 'cam', s.cam)?.n ?? s.cam) : '',
      codigo_honra: s.lado === 'm' ? s.jus || s.cod : s.cod,
      maestria: s.mae,
      dinheiro: Math.max(0, Math.round(s.ber)),
      ataques: s.ws.slice(0, 30).map((w, i) =>
        it(`a${i}`, {
          nome: w.n,
          detalhe: [w.t, w.al].filter(Boolean).join(', '),
          bonus: atkA(s, w),
          dano: `${dadoA(s, w)}${danA(s, w) ? (danA(s, w) > 0 ? '+' : '') + danA(s, w) : ''}`,
        }),
      ),
      tecnicas: [
        ...s.tec
          .map((n) => ({ n, t: TECS.find((q) => q[2] === n) }))
          .map((q, i) =>
            it(`t${i}`, {
              nome: q.n,
              fonte: 'estilo',
              custo: q.t?.[3] ?? 0,
              grau: String(q.t?.[1] || 'aux'),
            }),
          ),
        ...s.prp.map((p, i) =>
          it(`p${i}`, {
            nome: p.n || 'Técnica',
            fonte: 'estilo',
            grau: p.tp === 'aux' ? 'aux' : String(p.g),
          }),
        ),
        ...s.fru.tc.map((p, i) =>
          it(`f${i}`, {
            nome: p.n || 'Técnica',
            fonte: 'fruta',
            grau: p.tp === 'aux' ? 'aux' : String(p.g),
          }),
        ),
      ].slice(0, 80),
      caracteristicas: s.car.slice(0, 60).map((c, i) => it(`c${i}`, { nome: c.n, descricao: c.x })),
      individualidades: nome(s.ind, (n) => acheTr(s, 'ind', n)),
      defeitos: nome(s.def, (n) => acheTr(s, 'def', n)),
      treinamentos: nome(s.tre, (n) => acheTr(s, 'tre', n)),
      equipamentos: s.eq
        .slice(0, 150)
        .map((e, i) =>
          it(`e${i}`, { nome: e.n, qtd: Math.max(0, Math.round(e.q)), descricao: e.x }),
        ),
      [FOLHA]: guarda(s),
    };
  for (const a of ABS) {
    o[a.k] = lim(val(s, a.k), 1, 30);
    o[`prof_res_${a.k}`] = resT(s, a.k);
  }
  for (const p of PERS) o[`prof_${PER[p.k]}`] = s.ps.includes(p.k) || s.dob.includes(p.k);
  return o;
};
/** Igual, sem ligar para a ordem das chaves nem para campo vazio que ainda não existe lá. */
const cano = (v: unknown): string =>
    Array.isArray(v)
      ? `[${v.map(cano).join()}]`
      : v && typeof v === 'object'
        ? `{${Object.entries(v)
            .filter(([, x]) => x !== undefined && x !== '')
            .sort(([a], [b]) => (a < b ? -1 : 1))
            .map(([k, x]) => `${k}:${cano(x)}`)
            .join()}}`
        : (JSON.stringify(v) ?? ''),
  vaz = (v: unknown) =>
    v === undefined || v === '' || v === false || v === 0 || (Array.isArray(v) && !v.length);
export const igual = (a: unknown, b: unknown) => cano(a) === cano(b) || (vaz(a) && vaz(b));
/** Só o que mudou desde o que está lá. A lista da folha se junta parte por parte. */
export const muda = (s: S, base: Vals, antes: S | null): Record<string, Val> => {
  const n = exporta(s),
    a = antes ? exporta(antes) : null,
    o: Record<string, Val> = {};
  for (const [k, v] of Object.entries(n)) {
    if (a && igual(v, a[k])) continue;
    if (k === FOLHA) {
      const l = li(v),
        bl0 = li(base[k]),
        al = a ? li(a[k]) : [],
        m = new Map(bl0.map((i) => [i.id, i]));
      for (const i of l)
        if (
          !igual(
            i,
            al.find((z) => z.id === i.id),
          )
        )
          m.set(i.id, i);
      for (const i of al) if (!l.some((z) => z.id === i.id)) m.delete(i.id);
      const r = [...m.values()].sort((x, y) => (x.id < y.id ? -1 : 1));
      if (!igual(r, bl0)) o[k] = r;
      continue;
    }
    if (!igual(v, base[k])) o[k] = v;
  }
  return o;
};
/** Bônus de itens e maldições postos no Tabularium: quanto cada conta mudou. */
export const lerBx = (d: Record<string, number>): Bx | undefined => {
  const o: Bx = {
    cr: d.cr || 0,
    ini: d.iniciativa || 0,
    pe: d.pe || 0,
    pu: d.pu || 0,
    per: {},
    res: {},
  };
  for (const p of PERS) if (d[PER[p.k]]) o.per[p.k] = d[PER[p.k]];
  for (const a of ABS) if (d[`res_${a.k}`]) o.res[a.k] = d[`res_${a.k}`];
  return o.cr || o.ini || o.pe || o.pu || Object.keys(o.per).length || Object.keys(o.res).length
    ? o
    : undefined;
};
