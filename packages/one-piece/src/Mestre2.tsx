/* Mesa do mestre: escudo, encontro, gente, frutas, navios e geradores. */
import { useMemo, useState } from 'react';
import { ABS, NAVS } from './dados';
import { CATA, TIPOS, tipo, type Fr } from './fruta';
import {
  D,
  atkA,
  bl,
  cdT,
  crT,
  dadoA,
  danA,
  desl,
  est,
  extraD,
  inic,
  mdT,
  md,
  mt,
  nAtq,
  nmR,
  patente,
  peM,
  per,
  prf,
  puM,
  pvM,
  sabe,
  sn,
  uid,
  um,
  val,
  type S,
} from './calc';
import { PERS, COND, EXA } from './dados';
import { ENC10, LIMX, MARES, PORND, TABS_E, XPND, xpN } from './escudo';
import { GERS, navio, npc, type Tn } from './gera';
import { INIM, type Cb, type Gd, type In, type Mesa, type Npc } from './mesa';
import { LIVRO } from './bichos';
import { Navio } from './arte';
import { CriarFruta, Fruta, VerFr, deFr } from './Poderes';
import { acheC } from './catal';
import { conta } from './Blocos';
import { Busca, Esc, Fd, IB, Ic, Mod, Pn, Ps, Tg, Tx, hit, useApp } from './ui';
import { photo, pick } from './arq';
import { som } from './som';
const pt = (n: number) => n.toLocaleString('pt-BR');
export interface Gp {
  id: string;
  s: S;
}
export interface MP {
  gp: Gp[];
  abre: (i: string) => void;
  vira: (s: S) => void;
  daF: (id: string, f: S['fru']) => void;
}
const poeB = (x: Mesa, c: Omit<Cb, 'id'>): Mesa => {
  const n = x.cb.filter((q) => q.n.startsWith(c.n)).length;
  return { ...x, cb: [...x.cb, { ...c, id: uid(), n: n ? `${c.n} ${n + 1}` : c.n }] };
};
/* ---------- escudo ---------- */
export function Escudo() {
  const [q, setQ] = useState(''),
    [k, setK] = useState(''),
    l = TABS_E.filter((t) => (!k || t.k === k) && hit(q, t.t, t.x, ...t.l.flat())),
    cs = (!k || k === 'c') && Object.entries(COND).filter(([n, v]) => hit(q, n, v[1], 'condição'));
  return (
    <>
      <div className="lin">
        <div className="sgm">
          {[
            ['', 'Tudo'],
            ['j', 'Julgar'],
            ['l', 'Luta'],
            ['c', 'Condições'],
            ['o', 'Objetos'],
            ['m', 'Mar'],
            ['x', 'Experiência'],
          ].map(([a, n]) => (
            <button
              key={a}
              className={k === a ? 'on' : ''}
              aria-pressed={k === a}
              onClick={() => setK(a)}
            >
              {n}
            </button>
          ))}
        </div>
        <Busca v={q} on={setQ} p="Buscar no escudo" />
      </div>
      <div className="esd">
        {l.map((t) => (
          <section key={t.t} className="pn">
            <div className="pnt">
              <Ic n={t.i} s={30} />
              <h2>{t.t}</h2>
            </div>
            <div className="tbs">
              <table>
                <thead>
                  <tr>
                    {t.h.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.l.map((r, i) => (
                    <tr key={i}>
                      {r.map((c, j) =>
                        j ? (
                          <td key={j} className={c.length > 24 ? 'lg2' : ''}>
                            {c}
                          </td>
                        ) : (
                          <th key={j} className={c.length > 20 ? 'lg2' : ''}>
                            {c}
                          </th>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {t.x && <p className="mt-2">{t.x}</p>}
            <p className="di mt-1">{t.pg}</p>
          </section>
        ))}
        {cs && cs.length > 0 && (
          <section className="pn">
            <div className="pnt">
              <Ic n="knocked-out-stars" s={30} />
              <h2>Condições</h2>
            </div>
            {cs.map(([n, v]) => (
              <p key={n} className="tl">
                <b>{n}.</b> {v[1]}.
              </p>
            ))}
          </section>
        )}
        {(!k || k === 'c') && hit(q, 'exaustão', ...EXA) && (
          <section className="pn">
            <div className="pnt">
              <Ic n="sleepy" s={30} />
              <h2>Exaustão</h2>
            </div>
            <ol className="cta2">
              {EXA.slice(1).map((e, i) => (
                <li key={e}>
                  <b>{i + 1}</b>
                  {e}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </>
  );
}
/* ---------- encontro ---------- */
const NDS = XPND.map((x) => x[0]),
  DIF = ['Tranquilo', 'Fácil', 'Médio', 'Difícil', 'Mortal'];
export function Encontro({ gp }: { gp: Gp[] }) {
  const { mesa: m, setMesa, toast } = useApp(),
    [l, setL] = useState<{ n: string; nd: string; q: number; i?: In }[]>([]),
    [q, setQ] = useState(''),
    nv = m.nvs,
    T = LIMX[0].map((_, j) => nv.reduce((a, n) => a + LIMX[n - 1][j], 0)),
    qt = l.reduce((a, x) => a + x.q, 0),
    xp = l.reduce((a, x) => a + x.q * xpN(x.nd), 0),
    PS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5],
    b = qt <= 1 ? 1 : qt === 2 ? 2 : qt <= 6 ? 3 : qt <= 10 ? 4 : qt <= 14 ? 5 : 6,
    mul = qt ? PS[b + (nv.length < 3 ? 1 : nv.length > 4 ? -1 : 0)] : 1,
    aj = Math.floor(xp * mul),
    g = T.filter((t) => aj >= t).length,
    tds: In[] = useMemo(() => [...m.ini, ...LIVRO.map(doL), ...INIM], [m.ini]),
    ach = q.trim().length > 1 ? tds.filter((i) => hit(q, i[0], `nd ${i[2]}`)).slice(0, 14) : [],
    S1 = (v: number[]) => setMesa((x) => ({ ...x, nvs: v }));
  return (
    <Pn
      t="Montar um encontro"
      end={
        gp.length > 0 && (
          <button className="b s" onClick={() => S1(gp.slice(0, 10).map((x) => x.s.nv))}>
            Usar as fichas daqui
          </button>
        )
      }
    >
      <div className="g2">
        <div className="grid gap-5">
          <div>
            <p className="lab">Níveis do grupo</p>
            <div className="lin ali">
              {nv.map((n, i) => (
                <span key={i} className="lin nw">
                  <Ps
                    h
                    l={`Nível do ${i + 1}º`}
                    v={n}
                    a={1}
                    b={20}
                    on={(v) => S1(nv.map((x, j) => (j === i ? v : x)))}
                  />
                  {nv.length > 1 && (
                    <IB n="x" t="Tirar" s={16} on={() => S1(nv.filter((_, j) => j !== i))} />
                  )}
                </span>
              ))}
              {nv.length < 10 && (
                <button className="b s" onClick={() => S1([...nv, nv[nv.length - 1]])}>
                  Mais um
                </button>
              )}
            </div>
          </div>
          <div>
            <p className="lab">Inimigos</p>
            <Busca v={q} on={setQ} p="Nome ou ND 3" />
            <div className="lin mt-2">
              {ach.map((i, j) => (
                <button
                  key={j}
                  className="b s"
                  onClick={() => {
                    setL((x) =>
                      x.some((z) => z.n === i[0])
                        ? x.map((z) => (z.n === i[0] ? { ...z, q: z.q + 1 } : z))
                        : [...x, { n: i[0], nd: i[2], q: 1, i }],
                    );
                  }}
                >
                  {i[0]}, ND {i[2]}
                </button>
              ))}
            </div>
            {!ach.length && (
              <div className="lin mt-2">
                <select
                  className="nds"
                  aria-label="Um inimigo qualquer, pelo ND"
                  value=""
                  onChange={(e) =>
                    e.target.value &&
                    setL((x) => [
                      ...x.filter((z) => z.n !== `ND ${e.target.value}`),
                      { n: `ND ${e.target.value}`, nd: e.target.value, q: 1 },
                    ])
                  }
                >
                  <option value="">Ou só o ND</option>
                  {NDS.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid gap-2 mt-3">
              {l.map((x) => (
                <div key={x.n} className="lin">
                  <Ps
                    h
                    l={x.n}
                    v={x.q}
                    a={0}
                    b={60}
                    on={(v) =>
                      setL((y) =>
                        y.map((z) => (z.n === x.n ? { ...z, q: v } : z)).filter((z) => z.q > 0),
                      )
                    }
                  />
                  <b>{x.n}</b>
                  <span className="di">{pt(xpN(x.nd))} XP cada</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={`dfc d${g}`}>
          <b>{l.length ? DIF[g] : 'Sem inimigos'}</b>
          <div className="tbs">
            <table>
              <tbody>
                {['Fácil', 'Média', 'Difícil', 'Mortal'].map((n, i) => (
                  <tr key={n} className={g === i + 1 ? 'on' : ''}>
                    <th>{n}</th>
                    <td>a partir de {pt(T[i])} XP</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {l.length > 0 && (
            <>
              <p>
                {pt(xp)} XP, vezes {mt(mul)} pela quantidade: vale {pt(aj)}.
              </p>
              <p>
                Vencendo, cada um ganha <b>{pt(Math.floor(xp / nv.length))} XP</b>.
              </p>
              <div className="lin">
                <button
                  className="b p"
                  onClick={() => {
                    setMesa((x) =>
                      l.reduce((a, z) => {
                        let y = a;
                        for (let k = 0; k < z.q; k++) y = poeB(y, cbI(z.i ?? pND(z.nd)));
                        return y;
                      }, x),
                    );
                    toast('Todos na briga');
                  }}
                >
                  Pôr na briga
                </button>
                <button className="b" onClick={() => setL([])}>
                  Limpar
                </button>
              </div>
            </>
          )}
          <p className="di">
            Surpresa, lugar ruim ou falta de cobertura sobem um degrau. Vantagem do grupo desce um.
            Páginas 41 a 43 do Guia.
          </p>
        </div>
      </div>
    </Pn>
  );
}
/** Troca a linha do livro para o formato da mesa. */
export const doL = (l: (typeof LIVRO)[0]): In => [
  l[0],
  l[1],
  l[2],
  l[3],
  l[4],
  l[5],
  l[6] || 'Sem ataque direto',
  l[7],
  [
    l[8],
    l[11] ? `CD ${l[11]}` : '',
    l[10] !== '0 m' ? l[10] : '',
    `Livro dos Inimigos, pág. ${l[9]}`,
  ]
    .filter(Boolean)
    .join('. '),
];
const pND = (nd: string): In => {
  const p = PORND.find((x) => x[0] === nd) ?? PORND[4];
  return [
    `Inimigo ND ${nd}`,
    'b',
    nd,
    p[2],
    Math.round((p[3] + p[4]) / 2),
    p[5],
    `${p[6]} a ${p[7]} por rodada`,
    'pirate-skull',
    `CD ${p[8]}`,
  ];
};
export const cbI = (q: In): Omit<Cb, 'id'> => ({
  n: q[0],
  i: D(20) + Math.floor(q[5] / 3),
  pv: q[4],
  pvm: q[4],
  cr: q[3],
  x: `+${q[5]}, ${q[6]}. ${q[8]}`,
  j: false,
  cd: '',
  nd: q[2],
});
/* ---------- criar inimigo ---------- */
const ICI = [
  'pirate-skull',
  'pirate-captain',
  'katana',
  'rifle',
  'rank-3',
  'spy',
  'muscle-up',
  'ninja-head',
  'robot-golem',
  'wolf-head',
  'bear-head',
  'shark-fin',
  'giant-squid',
  'sea-dragon',
  'dragon-head',
  'crab',
  'snake',
  'gorilla',
  'eagle-head',
  'carnivorous-plant',
  'ghost',
  'werewolf',
  'giant',
  'person',
];
export function CriarIn({ era }: { era?: number }) {
  const { mesa, setMesa, close } = useApp(),
    [e, setE] = useState<In>(() =>
      era !== undefined ? mesa.ini[era] : ['', 'p', '1', 13, 43, 3, '', 'pirate-skull', ''],
    ),
    S1 = (i: number, v: string | number) =>
      setE((x) => x.map((z, j) => (j === i ? v : z)) as unknown as In),
    p = PORND.find((x) => x[0] === e[2]) ?? PORND[4],
    enche = (nd: string) => {
      const q = PORND.find((x) => x[0] === nd)!;
      setE((x) => [x[0], x[1], nd, q[2], Math.round((q[3] + q[4]) / 2), q[5], x[6], x[7], x[8]]);
    },
    df = PORND.findIndex((x) => e[4] <= x[4]);
  return (
    <Mod
      t={era !== undefined ? 'Mudar o inimigo' : 'Inimigo novo'}
      w={760}
      foot={
        <>
          {era !== undefined && (
            <button
              className="b per"
              onClick={() => {
                setMesa((x) => ({ ...x, ini: x.ini.filter((_, j) => j !== era) }));
                close();
              }}
            >
              Apagar
            </button>
          )}
          <button
            className="b p gr"
            disabled={!e[0].trim()}
            onClick={() => {
              setMesa((x) => ({
                ...x,
                ini: era !== undefined ? x.ini.map((z, j) => (j === era ? e : z)) : [e, ...x.ini],
              }));
              close();
            }}
          >
            Guardar
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="g2">
          <Fd l="Nome">
            <Tx v={e[0]} on={(v) => S1(0, v)} />
          </Fd>
          <Fd l="Nível de Desafio. Preenche os números">
            <select value={e[2]} onChange={(z) => enche(z.target.value)}>
              {PORND.map((x) => (
                <option key={x[0]}>{x[0]}</option>
              ))}
            </select>
          </Fd>
        </div>
        <Esc
          l="É"
          o={
            [
              ['p', 'Pirata'],
              ['m', 'Marinha ou Governo'],
              ['b', 'Bicho ou criatura'],
            ] as ['p' | 'm' | 'b', string][]
          }
          v={e[1]}
          on={(v) => S1(1, v)}
        />
        <div className="lin ali">
          <Ps l="CR" v={e[3]} a={5} b={40} on={(v) => S1(3, v)} />
          <Fd l="Vida">
            <input
              className="nds"
              style={{ width: 110 }}
              type="number"
              value={e[4]}
              onChange={(z) => S1(4, Math.max(1, +z.target.value || 1))}
            />
          </Fd>
          <Ps l="Para acertar" v={e[5]} a={0} b={30} on={(v) => S1(5, v)} />
        </div>
        <p className="ntc">
          No ND {p[0]}, o Guia sugere CR {p[2]}, de {p[3]} a {pt(p[4])} de vida, +{p[5]} para
          acertar, {p[6]} a {p[7]} de dano por rodada e CD {p[8]}. Vale {pt(xpN(p[0]))} XP.
          {df >= 0 &&
            PORND[df][0] !== e[2] &&
            ` Com essa vida, ele defende como ND ${PORND[df][0]}.`}
        </p>
        <Fd l="Ataques">
          <Tx v={e[6]} placeholder="2 ataques: Machado 2d12+4 cortante" on={(v) => S1(6, v)} />
        </Fd>
        <Fd l="O que faz de especial">
          <Tx area rows={3} v={e[8]} on={(v) => S1(8, v)} />
        </Fd>
        <div>
          <p className="lab">Ícone</p>
          <div className="lin">
            {ICI.map((i) => (
              <button
                key={i}
                className={`b s${e[7] === i ? ' sel' : ''}`}
                aria-label={i}
                onClick={() => S1(7, i)}
              >
                <Ic n={i} s={26} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </Mod>
  );
}
/* ---------- NPC ---------- */
function MiniF({ s }: { s: S }) {
  const t = sabe(s).slice(-5).reverse();
  return (
    <div className="mnf">
      <p className="nm3">
        <b>{pvM(s)}</b> HP <b>{crT(s)}</b> CR{' '}
        {peM(s) > 0 && (
          <>
            <b>{peM(s)}</b> PE{' '}
          </>
        )}
        {puM(s) > 0 && (
          <>
            <b>{puM(s)}</b> PU{' '}
          </>
        )}
        <b>{sn(inic(s))}</b> inic. <b>{mt(desl(s))}</b> m
      </p>
      <p>
        {ABS.map((a) => (
          <span key={a.k} className="hbz">
            <b>{a.s}</b> {val(s, a.k)} ({sn(md(s, a.k))})
          </span>
        ))}
      </p>
      <p>
        <b>Ataques, {nAtq(s)} por ação.</b>{' '}
        {s.ws
          .map(
            (w) =>
              `${w.n} ${sn(atkA(s, w))}, ${dadoA(s, w)}${danA(s, w) ? sn(danA(s, w)) : ''} ${w.t.toLowerCase()}`,
          )
          .join('. ')}
        .{extraD(s) && ` ${s.est === 'oni' ? 'Sede de sangue' : est(s.est)?.ex}: ${extraD(s)}.`}
      </p>
      <p>
        <b>Perícias.</b>{' '}
        {s.ps.map((k) => `${PERS.find((q) => q.k === k)?.n} ${sn(per(s, k))}`).join(', ')}.
      </p>
      {t.length > 0 && (
        <details className="dts">
          <summary>
            Técnicas: CD {cdT(s)}, acerto {sn(mdT(s))}
          </summary>
          {t.map((q) => (
            <p key={q[2]} className="tl">
              <b>
                {q[2]}, {q[3]} PE.
              </b>{' '}
              {conta(q, s)}
            </p>
          ))}
        </details>
      )}
      {s.fru.t && (
        <p>
          <b>{s.fru.n}.</b> {s.fru.x}.
        </p>
      )}
      {s.hk.arm > 0 && (
        <p>
          <b>Haki.</b> Armamento {s.hk.arm}, Observação {s.hk.obs}.
        </p>
      )}
    </div>
  );
}
const linhaS = (s: S) => {
  const w = s.ws[1] ?? s.ws[0];
  return `${nAtq(s) > 1 ? `${nAtq(s)}x ` : ''}${w ? `${w.n} ${sn(atkA(s, w))}, ${dadoA(s, w)}${sn(danA(s, w))}` : ''}. CD ${cdT(s)}`;
};
function Npc1({
  p,
  novo,
  vira,
  guarda,
}: {
  p: Npc;
  novo?: boolean;
  vira: MP['vira'];
  guarda?: () => void;
}) {
  const { setMesa, toast } = useApp(),
    s = p.s,
    M = (o: Partial<Npc>) =>
      setMesa((x) => ({ ...x, npc: x.npc.map((q) => (q.id === p.id ? { ...q, ...o } : q)) })),
    foto = async () => {
      const f = await pick('image/*');
      if (f)
        try {
          M({ img: await photo(f) });
        } catch (e) {
          toast((e as Error).message);
        }
    };
  return (
    <article className="npc">
      <header>
        {p.img ? (
          <img src={p.img} alt="" />
        ) : (
          <Ic n={s ? (est(s.est)?.i ?? 'person') : 'person'} s={56} />
        )}
        <div className="min-w-0">
          {novo ? (
            <h3>{p.n}</h3>
          ) : (
            <Tx className="tgn" aria-label="Nome" v={p.n} on={(n) => M({ n })} />
          )}
          <p className="di">{p.e}</p>
          {s && (
            <p>
              {nmR(s)}, {est(s.est)?.n}, {prf(s.pf)?.n}. Nível {s.nv}.{' '}
              {s.lado === 'm' ? patente(s).n : bl(s.rec)}
            </p>
          )}
        </div>
      </header>
      {s && <MiniF s={s} />}
      <dl className="qm">
        {p.x.map(([k, v], i) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              {novo ? (
                v
              ) : (
                <Tx
                  area
                  rows={1}
                  aria-label={k}
                  v={v}
                  on={(z) => M({ x: p.x.map((q, j) => (j === i ? [q[0], z] : q)) })}
                />
              )}
            </dd>
          </div>
        ))}
        {s && (
          <>
            <div>
              <dt>Trunfo</dt>
              <dd>{s.ind.map((q) => `${q}: ${acheC(s, 'ind', q)?.x ?? ''}`).join(' ')}</dd>
            </div>
            <div>
              <dt>Código</dt>
              <dd>{s.cod}</dd>
            </div>
            <div>
              <dt>Sonho</dt>
              <dd>{s.son}</dd>
            </div>
          </>
        )}
      </dl>
      <footer className="lin">
        {guarda && (
          <button className="b s p" onClick={guarda}>
            Guardar
          </button>
        )}
        {s && (
          <button
            className="b s"
            onClick={() => {
              setMesa((x) =>
                poeB(x, {
                  n: p.n,
                  i: D(20) + inic(s),
                  pv: pvM(s),
                  pvm: pvM(s),
                  cr: crT(s),
                  x: linhaS(s),
                  j: false,
                  cd: '',
                }),
              );
              toast(`${p.n} entrou na briga`);
            }}
          >
            Para a briga
          </button>
        )}
        {s && (
          <button
            className="b s"
            onClick={() =>
              vira({
                ...s,
                nome: p.n,
                epi: p.e,
                img: p.img || s.img,
                nota: p.x.map((q) => `${q[0]}: ${q[1]}`).join('\n'),
              })
            }
          >
            Abrir como ficha
          </button>
        )}
        {!novo && (
          <button className="b s" onClick={foto}>
            Foto
          </button>
        )}
        {!novo && (
          <IB
            n="x"
            t={`Apagar ${p.n}`}
            on={() => setMesa((x) => ({ ...x, npc: x.npc.filter((q) => q.id !== p.id) }))}
          />
        )}
      </footer>
    </article>
  );
}
export function Npcs({ vira }: { vira: MP['vira'] }) {
  const { mesa: m, setMesa } = useApp(),
    [t, setT] = useState<Tn>('p'),
    [nv, setNv] = useState(3),
    [fr, setFr] = useState(false),
    [l, setL] = useState<Npc[]>([]),
    [q, setQ] = useState(''),
    go = (n: number) => {
      som('dado');
      setL(Array.from({ length: n }, () => npc(t, nv, fr && t !== 'c')));
    };
  return (
    <>
      <Pn t="Gerador de NPC">
        <div className="lin ali">
          <Esc
            l="Quem"
            o={
              [
                ['p', 'Pirata'],
                ['m', 'Marinheiro'],
                ['c', 'Gente comum'],
              ] as [Tn, string][]
            }
            v={t}
            on={setT}
          />
          {t !== 'c' && <Ps l="Nível" v={nv} a={1} b={20} on={setNv} />}
          {t !== 'c' && <Tg l="Comeu uma fruta" v={fr} on={setFr} />}
          <div className="lin" style={{ alignSelf: 'end' }}>
            <button className="b p gr" onClick={() => go(1)}>
              Gerar um
            </button>
            <button className="b gr" onClick={() => go(3)}>
              Gerar três
            </button>
          </div>
        </div>
        <p className="di mt-2">
          Quem luta já vem com ficha inteira: raça, estilo, ofício, técnicas, defeito e segredo. Dá
          para abrir como ficha e jogar com ele.
        </p>
        {l.length > 0 && (
          <div className="g3 mt-4">
            {l.map((p) => (
              <Npc1
                key={p.id}
                p={p}
                novo
                vira={vira}
                guarda={() => {
                  setMesa((x) => ({ ...x, npc: [p, ...x.npc].slice(0, 80) }));
                  setL((y) => y.filter((z) => z.id !== p.id));
                }}
              />
            ))}
          </div>
        )}
      </Pn>
      <Pn t={`Guardados: ${m.npc.length}`} end={m.npc.length > 4 && <Busca v={q} on={setQ} />}>
        {m.npc.length ? (
          <div className="g3">
            {m.npc
              .filter((p) => hit(q, p.n, p.e, ...p.x.flat()))
              .map((p) => (
                <Npc1 key={p.id} p={p} vira={vira} />
              ))}
          </div>
        ) : (
          <p className="vaz">Ninguém ainda. Gere e toque em Guardar.</p>
        )}
      </Pn>
    </>
  );
}
/* ---------- frutas do mestre ---------- */
export function FrutasM({ gp, daF }: { gp: Gp[]; daF: MP['daF'] }) {
  const { mesa: m, setMesa, open, close, toast } = useApp(),
    [q, setQ] = useState(''),
    [t, setT] = useState(''),
    l = CATA.filter((f) => (!t || f.t === t) && hit(q, f.n, f.o, f.x)),
    dar = (f: S['fru'], nome: string) => (
      <Mod t={`Quem come a ${nome}?`} w={460}>
        <div className="grid gap-2">
          {gp.map((g) => (
            <button
              key={g.id}
              className="b jl"
              onClick={() => {
                daF(g.id, f);
                close();
                toast(`${g.s.nome || 'Sem nome'} comeu a ${nome}`);
              }}
            >
              {g.s.nome || 'Sem nome'}
              {g.s.fru.t && ` (perde a ${g.s.fru.n})`}
            </button>
          ))}
          {!gp.length && (
            <p>
              Nenhuma ficha neste aparelho. Salve a mesa em JSON, ou crie a mesma fruta na ficha do
              jogador.
            </p>
          )}
        </div>
      </Mod>
    ),
    ver = (f: Fr) =>
      open(
        <VerFr
          f={f}
          foot={
            <>
              <button
                className="b"
                onClick={() => {
                  setMesa((x) => ({ ...x, fr: [{ ...deFr(f, 1), id: uid() }, ...x.fr] }));
                  close();
                  toast('Guardada para mudar do seu jeito');
                }}
              >
                Copiar para as minhas
              </button>
              <button className="b p" onClick={() => open(dar(deFr(f, 1), f.n))}>
                Dar para um jogador
              </button>
            </>
          }
        />,
      );
  return (
    <>
      <Pn
        t={`Minhas frutas: ${m.fr.length}`}
        end={
          <button
            className="b p"
            onClick={() =>
              open(
                <CriarFruta
                  on={(f) =>
                    setMesa((x) => ({ ...x, fr: [{ ...f, id: uid() }, ...x.fr].slice(0, 80) }))
                  }
                />,
              )
            }
          >
            Criar uma fruta
          </button>
        }
      >
        {m.fr.length ? (
          <div className="ctg gd">
            {m.fr.map((f) => (
              <article key={f.id}>
                <Fruta n={f.n || 'Fruta'} c={f.c} s={96} img={f.img} />
                <div className="min-w-0">
                  <b>{f.n || 'Sem nome'}</b>
                  <em>
                    {f.o && `${f.o}. `}
                    {tipo(f.t)?.n}
                  </em>
                  <small>{f.x}</small>
                  <div className="lin mt-2">
                    <button
                      className="b s"
                      onClick={() =>
                        open(
                          <CriarFruta
                            ini={f}
                            on={(z) =>
                              setMesa((x) => ({
                                ...x,
                                fr: x.fr.map((y) => (y.id === f.id ? { ...z, id: f.id } : y)),
                              }))
                            }
                          />,
                        )
                      }
                    >
                      Mudar
                    </button>
                    <button className="b s" onClick={() => open(dar(f, f.n))}>
                      Dar
                    </button>
                    <IB
                      n="x"
                      t={`Apagar ${f.n}`}
                      s={16}
                      on={() => setMesa((x) => ({ ...x, fr: x.fr.filter((y) => y.id !== f.id) }))}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="vaz">
            Crie do zero, com nome, poder, cores e a sua imagem. Ou copie uma do catálogo e mude.
          </p>
        )}
      </Pn>
      <Pn
        t={`Catálogo: ${CATA.length}`}
        end={
          <button className="b p" onClick={() => ver(um(l.length ? l : CATA))}>
            Sortear
          </button>
        }
      >
        <div className="lin mb-3">
          <Busca v={q} on={setQ} />
          <button className={`b s${!t ? ' sel' : ''}`} onClick={() => setT('')}>
            Todas
          </button>
          {TIPOS.map((z) => (
            <button key={z.k} className={`b s${t === z.k ? ' sel' : ''}`} onClick={() => setT(z.k)}>
              {z.n}
            </button>
          ))}
        </div>
        <div className="ctg">
          {l.map((f) => (
            <button key={f.n} onClick={() => ver(f)}>
              <Fruta n={f.n} c={f.c} s={76} />
              <span>
                <b>{f.n}</b>
                <em>
                  {f.o}. {tipo(f.t)!.n}
                </em>
                <small>{f.x}.</small>
              </span>
            </button>
          ))}
        </div>
        <p className="di mt-3">
          O Guia sugere dar primeiro frutas simples. As que mudam o mundo (terremoto, tempo,
          exércitos) combinam mais com vilão ou com nível alto. Página 131.
        </p>
      </Pn>
    </>
  );
}
/* ---------- navios e geradores ---------- */
function Cartao({ c, on }: { c: Gd; on: (o: Partial<Gd> | null) => void }) {
  const { toast } = useApp();
  return (
    <article className="gdc">
      <header>
        <Tx className="tgn" aria-label="Título" v={c.t} on={(t) => on({ t })} />
        {c.g === 'navio' && (
          <IB
            n="foto"
            t="Imagem"
            on={async () => {
              const f = await pick('image/*');
              if (f)
                try {
                  on({ img: await photo(f) });
                } catch (e) {
                  toast((e as Error).message);
                }
            }}
          />
        )}
        <IB n="x" t={`Apagar ${c.t}`} on={() => on(null)} />
      </header>
      {c.g === 'navio' &&
        (c.img ? (
          <img src={c.img} alt="" className="nvm" />
        ) : (
          <svg viewBox="0 0 640 400" aria-hidden="true">
            <Navio
              x={320}
              y={270}
              s={0.62 + 0.12 * NAVS.findIndex((n) => n.k === c.k)}
              m={/Marinha/.test(c.x[0]?.[1] ?? '')}
              v="var(--pb)"
              v2="var(--f)"
              cs="#b5713a"
              ln="var(--ln)"
              bal={false}
            />
          </svg>
        ))}
      <dl className="qm">
        {c.x.map(([k, v], i) => (
          <div key={i}>
            <dt>{k}</dt>
            <dd>
              <Tx
                area
                rows={1}
                aria-label={k}
                v={v}
                on={(z) => on({ x: c.x.map((q, j) => (j === i ? [q[0], z] : q)) })}
              />
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
const mudaG = (set: (f: (m: Mesa) => Mesa) => void, id: string) => (o: Partial<Gd> | null) =>
  set((x) => ({
    ...x,
    gd: o ? x.gd.map((g) => (g.id === id ? { ...g, ...o } : g)) : x.gd.filter((g) => g.id !== id),
  }));
export function Navios() {
  const { mesa: m, setMesa, toast } = useApp(),
    [k, setK] = useState(''),
    l = m.gd.filter((g) => g.g === 'navio');
  return (
    <Pn
      t="Gerador de navio"
      end={
        <button
          className="b p gr"
          onClick={() => {
            som('dado');
            setMesa((x) => ({ ...x, gd: [navio(k || undefined), ...x.gd].slice(0, 120) }));
          }}
        >
          Lançar um navio
        </button>
      }
    >
      <Esc
        l="Tamanho"
        o={[['', 'Sortear'], ...NAVS.map((n) => [n.k, n.n] as [string, string])]}
        v={k}
        on={setK}
      />
      {l.length ? (
        <div className="g3 mt-4">
          {l.map((c) => (
            <div key={c.id}>
              <Cartao c={c} on={mudaG(setMesa, c.id)} />
              <button
                className="b s mt-2"
                onClick={() => {
                  const n = NAVS.find((q) => q.k === c.k) ?? NAVS[0];
                  setMesa((x) =>
                    poeB(x, {
                      n: c.t,
                      i: D(20),
                      pv: n.pv,
                      pvm: n.pv,
                      cr: n.cr,
                      x: `Tira ${n.br} de cada dano. ${n.can} canhões +${n.ca}, 3d10`,
                      j: false,
                      cd: '',
                    }),
                  );
                  toast(`${c.t} na briga`);
                }}
              >
                Para a briga
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="vaz mt-4">Nenhuma vela no horizonte.</p>
      )}
    </Pn>
  );
}
export function Geradores() {
  const { mesa: m, setMesa } = useApp(),
    [f, setF] = useState(''),
    l = m.gd.filter((g) => g.g !== 'navio' && (!f || g.g === f));
  return (
    <>
      <section className="ggs">
        {GERS.map((g) => (
          <button
            key={g.k}
            onClick={() => {
              som('dado');
              setF('');
              setMesa((x) => ({ ...x, gd: [g.f(), ...x.gd].slice(0, 120) }));
            }}
          >
            <Ic n={g.i} s={42} />
            <b>{g.n}</b>
            <small>{g.x}</small>
          </button>
        ))}
      </section>
      <Pn
        t="O que saiu"
        end={
          <>
            {l.length > 0 && (
              <select
                className="nds"
                aria-label="Filtrar"
                value={f}
                onChange={(e) => setF(e.target.value)}
              >
                <option value="">Tudo</option>
                {GERS.map((g) => (
                  <option key={g.k} value={g.k}>
                    {g.n}
                  </option>
                ))}
              </select>
            )}
            {l.length > 0 && (
              <button
                className="b s"
                onClick={() => setMesa((x) => ({ ...x, gd: x.gd.filter((g) => g.g === 'navio') }))}
              >
                Limpar
              </button>
            )}
          </>
        }
      >
        {l.length ? (
          <div className="g3">
            {l.map((c) => (
              <div key={c.id}>
                <small className="lab">{GERS.find((g) => g.k === c.g)?.n}</small>
                <Cartao c={c} on={mudaG(setMesa, c.id)} />
              </div>
            ))}
          </div>
        ) : (
          <p className="vaz">Toque em um acima. Tudo que sair fica guardado, e dá para editar.</p>
        )}
      </Pn>
    </>
  );
}
/* ---------- viagem ---------- */
export function Viagem() {
  const [i, setI] = useState(0),
    [b, setB] = useState(0),
    [r, setR] = useState<{ d: number; t: number; e?: number; x?: number }[]>([]),
    m = MARES[i],
    vai = () => {
      som('dado');
      setR(
        Array.from({ length: D(m[3]) }, () => {
          const d = D(20),
            t = d + b;
          return t >= m[1] ? { d, t } : { d, t, e: D(10), x: D(6) + D(6) };
        }),
      );
    };
  return (
    <Pn
      t="Viagem entre ilhas"
      end={
        <button className="b p" onClick={vai}>
          Zarpar
        </button>
      }
    >
      <div className="grid gap-4">
        <Esc
          l="Mar"
          o={MARES.map((q, j) => [j, q[0]] as [number, string])}
          v={i}
          on={(v) => {
            setI(v);
            setR([]);
          }}
        />
        <Ps l="Navegação do navegador" v={b} a={-5} b={25} on={setB} />
        <p>
          CD {m[1]}. Até {m[3]} {m[3] > 1 ? 'testes' : 'teste'} por viagem. Rei dos Mares: {m[2]}.
        </p>
        {r.length > 0 && (
          <ol className="mrl">
            {r.map((q, j) => (
              <li key={j} className={q.e ? 'on' : ''}>
                <b>
                  {q.t}, {q.e ? 'falhou' : 'passou'}
                </b>
                <span>
                  {q.e ? (
                    <>
                      {m[0] === 'Calm Belt' && [4, 7, 9, 10].includes(q.e)
                        ? 'Rei dos Mares. No Calm Belt, desastre vira monstro.'
                        : `${ENC10[q.e - 1][0]}. ${ENC10[q.e - 1][1].replace('2d6 dias', `${q.x} dias`)}.`}
                    </>
                  ) : (
                    'Mar tranquilo e vento bom.'
                  )}
                </span>
              </li>
            ))}
          </ol>
        )}
        <p className="di">Guia do Narrador, página 61.</p>
      </div>
    </Pn>
  );
}
/** XP de quem caiu, dividido. */
export function XpLuta({ gp }: { gp: Gp[] }) {
  const { mesa: m } = useApp(),
    c = m.cb.filter((x) => !x.j && x.pv <= 0 && x.nd),
    [n, setN] = useState(0),
    q = n || m.cb.filter((x) => x.j).length || gp.length || 4,
    t = c.reduce((a, x) => a + xpN(x.nd!), 0);
  if (!c.length) return null;
  return (
    <div className="ntc mt-3">
      <div className="lin">
        <span className="mr-auto">
          <b>{pt(t)} XP</b> por {c.length} {c.length > 1 ? 'caídos' : 'caído'}. Dá{' '}
          <b>{pt(Math.floor(t / q))}</b> para cada um.
        </span>
        <Ps h l="Dividir por" v={q} a={1} b={20} on={setN} />
      </div>
    </div>
  );
}
