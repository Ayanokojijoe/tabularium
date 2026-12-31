/* Mesa do mestre. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { D, bl, crT, est, inic, nomeA, epiA, pvM, sn, uid, um, type S } from './calc';
import { INIM, MAR, ilha, modG, type Cb, type Fo, type In, type Mesa } from './mesa';
import { LIVRO } from './bichos';
import { xpN } from './escudo';
import {
  CriarIn,
  Encontro,
  Escudo,
  FrutasM,
  Geradores,
  Navios,
  Npcs,
  Viagem,
  XpLuta,
  cbI,
  doL,
  type MP,
} from './Mestre2';
import { Busca, Fd, IB, Ic, Mod, Pn, Ps, Tg, Tx, hit, useApp } from './ui';
import { pick, photo, salvaImg, slug } from './arq';
import { pinta, type Pst } from './Cartaz';
import { som } from './som';
import { Meritos } from './Meritos';
const TB: [string, string, string][] = [
  ['luta', 'Combate', 'crossed-swords'],
  ['esc', 'Escudo', 'shield-reflect'],
  ['inim', 'Inimigos', 'pirate-skull'],
  ['enc', 'Encontro', 'laurels'],
  ['npc', 'NPCs', 'conversation'],
  ['mer', 'Méritos', 'rank-3'],
  ['fruta', 'Frutas', 'trophy'],
  ['ger', 'Geradores', 'rolling-dices'],
  ['ilha', 'Ilhas', 'island'],
  ['mar', 'No mar', 'big-wave'],
  ['nav', 'Navios', 'caravel'],
  ['guerra', 'Guerra', 'cannon'],
  ['cartaz', 'Cartazes', 'wanted-reward'],
  ['nota', 'Notas', 'quill-ink'],
];
export function Mestre({ gp, abre, acoes, vira, daF }: MP & { acoes: ReactNode }) {
  const [t, setT] = useState('luta');
  return (
    <>
      <header className="mst">
        <h1 className="tth g">Mesa do mestre</h1>
        <div className="lin">{acoes}</div>
      </header>
      <nav className="mtb" aria-label="Ferramentas">
        {TB.map(([k, n, i]) => (
          <button
            key={k}
            className={t === k ? 'on' : ''}
            aria-pressed={t === k}
            onClick={() => setT(k)}
          >
            <Ic n={i} s={30} />
            {n}
          </button>
        ))}
      </nav>
      {t === 'luta' && <Luta gp={gp} abre={abre} />}
      {t === 'inim' && <Inimigos />}
      {t === 'ilha' && <Ilhas />}
      {t === 'mar' && <NoMar />}
      {t === 'guerra' && <Guerra />}
      {t === 'esc' && <Escudo />}
      {t === 'enc' && <Encontro gp={gp} />}
      {t === 'npc' && <Npcs vira={vira} />}
      {t === 'ger' && <Geradores />}
      {t === 'nav' && <Navios />}
      {t === 'fruta' && <FrutasM gp={gp} daF={daF} />}
      {t === 'cartaz' && <Cartazes />}
      {t === 'nota' && <Nota />}
      {t === 'mer' && <Meritos gp={gp} />}
    </>
  );
}
function Luta({ gp, abre }: { gp: { id: string; s: S }[]; abre: (i: string) => void }) {
  const { mesa: m, setMesa } = useApp(),
    l = [...m.cb].sort((a, b) => b.i - a.i),
    M = (o: Partial<Mesa>) => setMesa((x) => ({ ...x, ...o })),
    mu = (id: string, o: Partial<Cb>) =>
      setMesa((x) => ({ ...x, cb: x.cb.map((c) => (c.id === id ? { ...c, ...o } : c)) })),
    [n, setN] = useState(''),
    vez = Math.min(m.vez, Math.max(0, l.length - 1)),
    prox = () => {
      const v = vez + 1;
      M(v >= l.length ? { vez: 0, rod: m.rod + 1 } : { vez: v });
    };
  return (
    <>
      <Pn
        t={l.length ? `Rodada ${m.rod}` : 'Combate'}
        end={
          l.length > 0 && (
            <>
              <button
                className="b s"
                onClick={() =>
                  setMesa((x) => ({
                    ...x,
                    cb: x.cb.map((c) => ({ ...c, i: D(20) + (c.j ? 0 : 2) })),
                    vez: 0,
                    rod: 1,
                  }))
                }
              >
                Rolar iniciativas
              </button>
              <button className="b s" onClick={() => M({ cb: [], vez: 0, rod: 1 })}>
                Limpar
              </button>
            </>
          )
        }
      >
        {l.length > 0 ? (
          <ol className="lut">
            {l.map((c, i) => (
              <li
                key={c.id}
                className={`${i === vez ? 'on' : ''}${c.pv <= 0 ? ' mt' : ''}${c.j ? ' jo' : ''}`}
              >
                <Ps
                  h
                  l={`Iniciativa de ${c.n}`}
                  v={c.i}
                  a={-20}
                  b={60}
                  on={(v) => mu(c.id, { i: v })}
                />
                <div className="min-w-0">
                  <Tx aria-label="Nome" v={c.n} on={(v) => mu(c.id, { n: v })} />
                  <small>
                    CR {c.cr}
                    {c.x && `. ${c.x}`}
                  </small>
                  <Tx
                    aria-label="Condições"
                    placeholder="Condições"
                    v={c.cd}
                    on={(v) => mu(c.id, { cd: v })}
                  />
                </div>
                <div className="lpv">
                  <div className="csc">
                    <i
                      style={{
                        width: `${c.pvm ? Math.max(0, Math.min(100, (c.pv / c.pvm) * 100)) : 0}%`,
                      }}
                    />
                    <b>
                      {c.pv} de {c.pvm}
                    </b>
                  </div>
                  <div className="lin">
                    {[-10, -5, -1, 1, 5].map((v) => (
                      <button
                        key={v}
                        className="b s"
                        onClick={() => mu(c.id, { pv: Math.min(c.pvm, c.pv + v) })}
                      >
                        {sn(v)}
                      </button>
                    ))}
                  </div>
                </div>
                <IB
                  n="x"
                  t={`Tirar ${c.n}`}
                  on={() => setMesa((x) => ({ ...x, cb: x.cb.filter((q) => q.id !== c.id) }))}
                />
              </li>
            ))}
          </ol>
        ) : (
          <p className="vaz">
            Ninguém na briga. Traga gente pelas fichas, pelos Inimigos ou pelo nome.
          </p>
        )}
        <XpLuta gp={gp} />
        {l.length > 0 && (
          <button className="b p gr mt-4" onClick={prox}>
            Próximo turno
          </button>
        )}
        <form
          className="lin nw mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!n.trim()) return;
            setMesa((x) => ({
              ...x,
              cb: [
                ...x.cb,
                {
                  id: uid(),
                  n: n.trim(),
                  i: D(20),
                  pv: 20,
                  pvm: 20,
                  cr: 12,
                  x: '',
                  j: false,
                  cd: '',
                },
              ],
            }));
            setN('');
          }}
        >
          <Tx aria-label="Nome" placeholder="Outro combatente" v={n} on={setN} />
          <button className="b">Pôr</button>
        </form>
      </Pn>
      {gp.length > 0 && (
        <Pn t="Fichas neste aparelho">
          <div className="fmm">
            {gp.map(({ id, s }) => (
              <div key={id}>
                <Ic n={est(s.est)?.i ?? 'person'} s={34} />
                <span>
                  <b>{s.nome || 'Sem nome'}</b>
                  <small>
                    Nível {s.nv}. {s.pv} de {pvM(s)} PV, CR {crT(s)}
                  </small>
                </span>
                <button
                  className="b s"
                  onClick={() =>
                    setMesa((x) => ({
                      ...x,
                      cb: [
                        ...x.cb,
                        {
                          id: uid(),
                          n: s.nome || 'Sem nome',
                          i: D(20) + inic(s),
                          pv: s.pv,
                          pvm: pvM(s),
                          cr: crT(s),
                          x: '',
                          j: true,
                          cd: s.cond.join(', '),
                        },
                      ],
                    }))
                  }
                >
                  Para a briga
                </button>
                <button className="b s" onClick={() => abre(id)}>
                  Abrir
                </button>
              </div>
            ))}
          </div>
        </Pn>
      )}
    </>
  );
}
function Inimigos() {
  const { setMesa, toast, mesa: m, open } = useApp(),
    [q, setQ] = useState(''),
    [g, setG] = useState(''),
    [o, setO] = useState(''),
    [nd, setNd] = useState(''),
    [mx, setMx] = useState(24),
    T: { e: In; f: string; k?: number }[] = [
      ...m.ini.map((e, k) => ({ e, f: 'meu', k })),
      ...LIVRO.map((e) => ({ e: doL(e), f: 'livro' })),
      ...INIM.map((e) => ({ e, f: 'casa' })),
    ],
    v = (x: string) => (x.includes('/') ? 1 / +x.split('/')[1] : +x),
    fx: Record<string, [number, number]> = {
      a: [0, 1],
      b: [2, 4],
      c: [5, 9],
      d: [10, 15],
      e: [16, 30],
    },
    l = T.filter(
      (i) =>
        (!g || i.e[1] === g) &&
        (!o || i.f === o) &&
        (!nd || (v(i.e[2]) >= fx[nd][0] && v(i.e[2]) <= fx[nd][1])) &&
        hit(q, i.e[0], i.e[8], i.e[6]),
    );
  return (
    <Pn
      t="Inimigos"
      end={
        <>
          <Busca v={q} on={setQ} />
          <button className="b p" onClick={() => open(<CriarIn />)}>
            Criar um
          </button>
        </>
      }
    >
      <div className="lin mb-2">
        {(
          [
            ['', 'Todos'],
            ['p', 'Piratas'],
            ['m', 'Marinha e Governo'],
            ['b', 'Bichos'],
          ] as const
        ).map(([k, n]) => (
          <button key={k} className={`b s${g === k ? ' sel' : ''}`} onClick={() => setG(k)}>
            {n}
          </button>
        ))}
        <select
          className="nds"
          aria-label="Nível de Desafio"
          value={nd}
          onChange={(e) => setNd(e.target.value)}
        >
          <option value="">Qualquer ND</option>
          <option value="a">ND até 1</option>
          <option value="b">ND 2 a 4</option>
          <option value="c">ND 5 a 9</option>
          <option value="d">ND 10 a 15</option>
          <option value="e">ND 16 ou mais</option>
        </select>
        <select
          className="nds"
          aria-label="De onde"
          value={o}
          onChange={(e) => setO(e.target.value)}
        >
          <option value="">De qualquer lugar</option>
          <option value="livro">Do livro</option>
          <option value="casa">Desta ficha</option>
          <option value="meu">Meus</option>
        </select>
      </div>
      <p className="di mb-4">{l.length} inimigos</p>
      <div className="ini">
        {l.slice(0, mx).map(({ e: i, f, k }, j) => (
          <article key={f + i[0] + j} className={'i' + i[1]}>
            <Ic n={i[7]} s={56} />
            <div>
              <h3>{i[0]}</h3>
              <p className="nm3">
                <b>{i[2]}</b> ND <b>{i[3]}</b> CR <b>{i[4]}</b> PV
              </p>
              <p>
                +{i[5]} para acertar. {i[6]}.
              </p>
              <p className="di">
                {i[8]}
                {i[8] && '.'} {xpN(i[2]).toLocaleString('pt-BR')} XP
                {f === 'casa' && '. Criado para esta ficha'}
              </p>
            </div>
            <div className="lin">
              <button
                className="b s"
                onClick={() => {
                  setMesa((x) => {
                    const n = x.cb.filter((c) => c.n.startsWith(i[0])).length,
                      c = { ...cbI(i), id: uid() };
                    return { ...x, cb: [...x.cb, n ? { ...c, n: `${i[0]} ${n + 1}` } : c] };
                  });
                  toast(`${i[0]} entrou na briga`);
                }}
              >
                Para a briga
              </button>
              <button
                className="b s"
                onClick={() =>
                  k !== undefined
                    ? open(<CriarIn era={k} />)
                    : (setMesa((x) => ({
                        ...x,
                        ini: [[`${i[0]} (cópia)`, ...i.slice(1)] as unknown as In, ...x.ini],
                      })),
                      toast('Copiado para Meus. Agora dá para mudar'))
                }
              >
                {k !== undefined ? 'Mudar' : 'Copiar'}
              </button>
            </div>
          </article>
        ))}
      </div>
      {l.length > mx && (
        <button className="b mt-4" onClick={() => setMx(mx + 36)}>
          Mostrar mais {Math.min(36, l.length - mx)}
        </button>
      )}
      <p className="di mt-4">
        Os do livro vêm do Inimigos V2: aqui estão os números e o nome dos traços, e a página tem o
        texto completo.
      </p>
    </Pn>
  );
}
function Ilhas() {
  const { mesa: m, setMesa } = useApp();
  return (
    <Pn
      t="Ilhas"
      end={
        <button
          className="b p"
          onClick={() => setMesa((x) => ({ ...x, il: [ilha(), ...x.il].slice(0, 30) }))}
        >
          Avistar uma ilha
        </button>
      }
    >
      {!m.il.length && <p className="vaz">Terra à vista? Ainda não.</p>}
      <div className="ils">
        {m.il.map((i) => (
          <article key={i.id}>
            <header>
              <Tx
                aria-label="Nome da ilha"
                v={i.t}
                on={(t) =>
                  setMesa((x) => ({ ...x, il: x.il.map((q) => (q.id === i.id ? { ...q, t } : q)) }))
                }
              />
              <IB
                n="x"
                t={`Apagar ${i.t}`}
                on={() => setMesa((x) => ({ ...x, il: x.il.filter((q) => q.id !== i.id) }))}
              />
            </header>
            <dl>
              {i.x.map(([k, v], j) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>
                    {v}
                    <IB
                      n="dado"
                      t={`Sortear ${k} de novo`}
                      s={16}
                      on={() =>
                        setMesa((x) => ({
                          ...x,
                          il: x.il.map((q) =>
                            q.id === i.id
                              ? { ...q, x: q.x.map((w, z) => (z === j ? ilha().x[j] : w)) }
                              : q,
                          ),
                        }))
                      }
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </Pn>
  );
}
function NoMar() {
  const [l, setL] = useState<number[]>([]),
    [mr, setMr] = useState(1);
  return (
    <div className="g2">
      <Viagem />
      <Pn
        t="O que acontece no caminho"
        end={
          <button
            className="b p"
            onClick={() => {
              som('dado');
              setL((x) => [Math.floor(Math.random() * MAR.length), ...x].slice(0, 7));
            }}
          >
            Um dia de viagem
          </button>
        }
      >
        {l.length ? (
          <ol className="mrl">
            {l.map((i, k) => (
              <li key={l.length - k} className={k ? '' : 'on'}>
                <b>{MAR[i][0]}</b>
                <span>{MAR[i][1]}.</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="vaz">Mar liso até onde a vista alcança.</p>
        )}
      </Pn>
      <Pn t="Corrente marinha">
        <div className="cnl um">
          {[
            ['0', 'Calm Belt. Sem motor, ninguém sai do lugar'],
            ['1', 'Normal: +8 nós a favor, −5 contra'],
            ['2', 'Violenta: 18 nós, a favor ou contra'],
            ['3', 'Catástrofe: 40 nós, sem controle'],
          ].map(([n, x], i) => (
            <button key={n} className={mr === i ? 'on' : ''} onClick={() => setMr(i)}>
              <b>Nível {n}</b>
              <small>{x}</small>
            </button>
          ))}
        </div>
        <p className="di mt-3">Página 289. Sem navegador, a viagem demora 1d4 meses a mais.</p>
      </Pn>
    </div>
  );
}
function Guerra() {
  const { mesa: m, setMesa } = useApp(),
    [r, setR] = useState<{ a: number[]; b: number[]; t: string; v: number } | null>(null),
    S1 = (i: 0 | 1, o: Partial<Fo>) => {
      setR(null);
      setMesa((x) => ({
        ...x,
        fo: x.fo.map((f, j) => (j === i ? { ...f, ...o } : f)) as [Fo, Fo],
      }));
    },
    md = [modG(m.fo[0], m.fo[1]), modG(m.fo[1], m.fo[0])],
    tt = md.map((l) => l.reduce((a, b) => a + b[0], 0));
  const luta = () => {
    som('dado');
    let a: number[] = [],
      b: number[] = [],
      v = -1,
      n = 0;
    do {
      a = [D(20), D(20), D(20)].map((q) => q + tt[0]).sort((x, y) => y - x);
      b = [D(20), D(20), D(20)].map((q) => q + tt[1]).sort((x, y) => y - x);
      if (a[1] > b[0]) v = 0;
      else if (b[1] > a[0]) v = 1;
    } while (v < 0 && ++n < 400);
    if (v < 0) v = a[0] >= b[0] ? 0 : 1;
    const df = Math.abs(a[0] - b[0]),
      T =
        df >= 15
          ? ['Grande vitória', 5, 90]
          : df >= 6
            ? ['Vitória', 15, 75]
            : ['Vitória por pouco', 35, 50];
    setR({
      a,
      b,
      v,
      t: `${T[0]} de ${m.fo[v].n}. Quem venceu perde ${T[1]}% dos homens, e quem perdeu, ${T[2]}%.`,
    });
  };
  return (
    <Pn
      t="Teste de Guerra"
      end={
        <button className="b p" onClick={luta}>
          Começar a batalha
        </button>
      }
    >
      <p className="mb-4">
        Para quando a briga é de tropa contra tropa. Três d20 de cada lado: vence quem tiver os dois
        maiores. Página 276.
      </p>
      {r && (
        <div className="gur" role="status">
          <p className={r.v ? '' : 'on'}>
            {r.a.map((n, i) => (
              <b key={i}>{n}</b>
            ))}
          </p>
          <strong>{r.t}</strong>
          <p className={r.v ? 'on' : ''}>
            {r.b.map((n, i) => (
              <b key={i}>{n}</b>
            ))}
          </p>
        </div>
      )}
      <div className="g2">
        {m.fo.map((f, i) => {
          const k = i as 0 | 1;
          return (
            <div key={i} className="fog">
              <Tx className="tgr" aria-label="Nome da força" v={f.n} on={(n) => S1(k, { n })} />
              <div className="lin ali">
                <Fd l="Homens">
                  <input
                    type="number"
                    value={f.h}
                    onChange={(e) => S1(k, { h: Math.max(1, +e.target.value || 1) })}
                  />
                </Fd>
                <Ps l="ND das tropas" v={f.nd} b={30} on={(nd) => S1(k, { nd })} />
                <Ps l="Canhões" v={f.can} b={200} on={(can) => S1(k, { can })} />
                <Ps l="ND do comandante" v={f.com} b={30} on={(com) => S1(k, { com })} />
                <Ps l="Influência" v={f.inf} b={3} on={(inf) => S1(k, { inf })} />
              </div>
              <Tg l="Defende um muro" v={f.muro} on={(muro) => S1(k, { muro })} />
              <ul className="cta2">
                {md[i].map(([n, x]) => (
                  <li key={x}>
                    <b>{sn(n)}</b>
                    {x}
                  </li>
                ))}
                <li>
                  <b>{sn(tt[i])}</b>Total
                </li>
              </ul>
            </div>
          );
        })}
      </div>
    </Pn>
  );
}
const F0 = (): Pst => ({
  m: false,
  nome: 'Baro Quebra-Mar',
  epi: 'o Sem-Pressa',
  img: '',
  ic: 'pirate-captain',
  rec: 30e6,
  pat: 5,
  uni: '',
  jr: null,
  band: '',
});
function Cartazes() {
  const { toast } = useApp(),
    [p, setP] = useState<Pst>(F0),
    cv = useRef<HTMLCanvasElement>(null),
    m = (o: Partial<Pst>) => setP((x) => ({ ...x, ...o }));
  useEffect(() => {
    if (cv.current) void pinta(cv.current, p);
  }, [p]);
  return (
    <Pn t="Cartazes">
      <div className="ctp">
        <canvas
          ref={cv}
          width={1000}
          height={1414}
          className="ctv"
          role="img"
          aria-label={`Cartaz de ${p.nome}`}
        />
        <div className="grid gap-4">
          <p>Faça o cartaz de qualquer um: vilão, amigo da mesa, o cachorro do navio.</p>
          <Fd l="Nome">
            <Tx v={p.nome} on={(nome) => m({ nome })} />
          </Fd>
          <Fd l="Epíteto">
            <Tx v={p.epi} on={(epi) => m({ epi })} />
          </Fd>
          <Fd l="Recompensa">
            <input
              type="number"
              value={p.rec}
              onChange={(e) => m({ rec: Math.max(0, +e.target.value || 0) })}
            />
          </Fd>
          <p className="lead">{bl(p.rec)}</p>
          <div className="lin">
            <button
              className="b"
              onClick={async () => {
                const f = await pick('image/*');
                if (f)
                  try {
                    m({ img: await photo(f) });
                  } catch (e) {
                    toast((e as Error).message);
                  }
              }}
            >
              Pôr uma foto
            </button>
            <button
              className="b"
              onClick={() =>
                m({
                  nome: nomeA(),
                  epi: epiA(),
                  rec: um([3e6, 8e6, 16e6, 30e6, 66e6, 120e6, 300e6]),
                  img: '',
                  ic: um(INIM)[7],
                })
              }
            >
              Sortear
            </button>
            <button
              className="b p"
              onClick={() =>
                cv.current?.toBlob(async (b) => {
                  if (b)
                    toast(
                      (await salvaImg(`procurado-${slug(p.nome)}.png`, b))
                        ? 'Imagem salva'
                        : 'A imagem não foi salva',
                    );
                }, 'image/png')
              }
            >
              Salvar imagem
            </button>
          </div>
        </div>
      </div>
    </Pn>
  );
}
function Nota() {
  const { mesa: m, setMesa } = useApp();
  return (
    <Pn t="Notas do mestre">
      <Tx
        area
        rows={16}
        aria-label="Notas"
        placeholder="O que os jogadores não podem saber"
        v={m.nota}
        on={(nota) => setMesa((x) => ({ ...x, nota }))}
      />
    </Pn>
  );
}
export { Mod };
