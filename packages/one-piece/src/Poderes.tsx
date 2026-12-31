/* Golpes do estilo, fruta e Haki. */
import { useState } from 'react';
import { ABS, COND, CUSTO, GRNV, HAKI, MAES } from './dados';
import {
  F0,
  atT,
  cdF,
  cdT,
  cota,
  desp,
  est,
  extraD,
  grMax,
  ix,
  log,
  mdF,
  mdT,
  nmE,
  paM,
  paU,
  peM,
  puM,
  sabe,
  segue,
  sn,
  soco,
  stg,
  tMae,
  tcs,
  tid,
  total,
  um,
  val,
  type Fru,
  type S,
} from './calc';
import {
  ALVS,
  ANCES,
  CATA,
  COMUNS,
  DTS,
  EFS,
  ESPEC,
  HEAVY,
  POINTS,
  PROPS,
  REDS,
  TIPOS,
  alcance,
  custo,
  dano,
  dado,
  efeitos,
  erros,
  kit,
  lim,
  nova,
  soma,
  tipo,
  vagas,
  type Fr,
  type Tc,
  type Tf,
} from './fruta';
import { Fruta as FrD } from './arte';
import { AC, Teste, Usar, dePt, deTL, deTc, type Gp } from './Jogo';
import { Busca, Esc, Fd, IB, Ic, Info, Mod, Pn, Ps, Tag, Tg, Tx, hit, useApp } from './ui';
import { Carac, Escolhas, Inicio, LivroTec, TabEst, conta } from './Blocos';
import { Propria } from './Pessoa';
import { photo, pick } from './arq';
import { askConfirm } from './askDialog';
/** A fruta: a imagem escolhida, ou o desenho. */
export const Fruta = ({
  n,
  c,
  s = 160,
  cl = '',
  img,
}: {
  n: string;
  c: [string, string];
  s?: number;
  cl?: string;
  img?: string;
}) =>
  img ? (
    <img src={img} alt={n} className="frm" style={{ width: s, height: s }} />
  ) : (
    <FrD n={n} c={c} s={s} cl={cl} />
  );
/** Um golpe, em cartão. */
const Gc = ({ g, ed, x, pool }: { g: Gp; ed?: () => void; x?: string; pool: number }) => {
  const { open } = useApp();
  return (
    <article className={`gc g${g.g}${g.c > pool ? ' sem' : ''}`}>
      <button onClick={() => open(<Usar g={g} />)}>
        <header>
          <b>{g.n}</b>
          <em>
            {g.c}
            <small>{g.p.toUpperCase()}</small>
          </em>
        </header>
        <p className="gcd">
          {g.d ? <strong>{g.d}</strong> : <span>{AC[g.ac]}</span>}
          {g.al && <span>{g.al}</span>}
        </p>
        {(g.x || g.co.length > 0) && (
          <p className="gcx">
            {[g.x, g.co.length && !g.x.includes(g.co[0]) ? g.co.join(' ou ') : '']
              .filter(Boolean)
              .join('. ')}
          </p>
        )}
        {x && <p className="gcx di">{x}</p>}
      </button>
      {ed && <IB n="lapis" t={`Editar ${g.n}`} s={17} on={ed} />}
    </article>
  );
};
function Escolher({ g }: { g: number }) {
  const { s, up } = useApp(),
    c = cota(s, g),
    l = tcs(s).filter((t) => t[1] === g),
    n = l.filter((t) => s.tec.includes(tid(t))).length;
  return (
    <Mod t={`Técnicas de ${g}º grau`} w={720}>
      <p className="mb-3">
        Escolha {c}. Você tem {n}.
        {s.est === 'espadachim' && ' O livro deixa pegar mais nas trocas de postura.'}
      </p>
      <div className="cnl">
        {l.map((t) => {
          const k = tid(t),
            on = s.tec.includes(k),
            q = deTL(s, t);
          return (
            <button
              key={k}
              className={on ? 'on' : ''}
              aria-pressed={on}
              onClick={() =>
                up('técnica', (x) => ({
                  ...x,
                  tec: on ? x.tec.filter((z) => z !== k) : [...x.tec, k],
                }))
              }
            >
              <b>{q.n}</b>
              <small>
                {q.c} PE. {conta(t, s)}
              </small>
            </button>
          );
        })}
      </div>
    </Mod>
  );
}
export function Golpes() {
  const { s, up, open, go } = useApp(),
    e = est(s.est),
    m = grMax(s.nv),
    l = sabe(s),
    P = total(s) ? s.pu : s.pe,
    [tudo, setTudo] = useState(false);
  if (!e)
    return (
      <Pn t="Golpes">
        <p className="mb-3">Escolha um estilo de combate para ver as técnicas.</p>
        <button className="b p" onClick={() => go('guia')}>
          Montar o personagem
        </button>
      </Pn>
    );
  const prox = GRNV.find((n) => n > s.nv);
  return (
    <>
      <div className="gph">
        <Ic n={e.i} s={92} />
        <div>
          <h1>{nmE(s)}</h1>
          <p>{e.x}</p>
        </div>
        <dl>
          <div>
            <dt>CD</dt>
            <dd>{cdT(s)}</dd>
          </div>
          <div>
            <dt>Acerto</dt>
            <dd>{sn(mdT(s))}</dd>
          </div>
          <div>
            <dt>Energia</dt>
            <dd>
              {P}
              <small> de {total(s) ? puM(s) : peM(s)}</small>
            </dd>
          </div>
          <div>
            <dt>Soco</dt>
            <dd>{soco(s)}</dd>
          </div>
          {extraD(s) && (
            <div>
              <dt>{e.ex === 'Desarmado' ? 'Sede de sangue' : e.ex}</dt>
              <dd>{extraD(s)}</dd>
            </div>
          )}
        </dl>
      </div>
      <div className="lin">
        <button
          className="b"
          onClick={() =>
            open(
              <Mod t="Todas as técnicas" w={1040}>
                <LivroTec ini={s.est} />
              </Mod>,
            )
          }
        >
          <Ic n="evil-book" s={24} />
          Todas as técnicas, com descrição
        </button>
        <button
          className="b"
          onClick={() =>
            open(
              <Mod t={`${e.n}, nível por nível`} w={1040}>
                <h3 className="sth">Como começa</h3>
                <Inicio k={e.k} />
                <h3 className="sth mt-5">Tabela</h3>
                <TabEst k={e.k} nv={s.nv} />
              </Mod>,
            )
          }
        >
          <Ic n="laurels" s={24} />
          Tabela do estilo
        </button>
        <button className="b" onClick={() => open(<Propria k="e" />)}>
          Criar o meu estilo
        </button>
      </div>
      {s.px.e && (
        <Pn t={nmE(s)}>
          <p className="lead">{s.px.e.x}</p>
          {s.px.e.t.map(([n, x]) => (
            <p key={n} className="tl">
              <b>{n}.</b> {x}
            </p>
          ))}
        </Pn>
      )}
      <Escolhas />
      {e.sub && (
        <Pn t={e.sub.t}>
          <div className="cnl">
            {e.sub.o.map(([k, n, x]) => (
              <button
                key={k}
                className={s.sub === k ? 'on' : ''}
                aria-pressed={s.sub === k}
                onClick={() => up('caminho', (z) => segue(z, { ...z, sub: k }))}
              >
                <b>{n}</b>
                <small>{x}</small>
              </button>
            ))}
          </div>
        </Pn>
      )}
      {total(s) && (
        <p className="ntc">
          Usuário especialista total esquece as técnicas do estilo. As da fruta estão em Poderes.
        </p>
      )}
      {!total(s) && (
        <section>
          <div className="lin mb-3">
            <h2 className="tth">Técnicas</h2>
            <span className="ml-auto di">{ABS[ix(atT(s))].n}</span>
          </div>
          {Array.from({ length: m }, (_, i) => i + 1).map((g) => {
            const c = cota(s, g),
              q = l.filter((t) => t[1] === g && !t[0].startsWith('m:'));
            return (
              <div key={g} className="grg">
                <h3>
                  <b>{g}º</b> grau
                  {c > 0 && (
                    <button className="b s" onClick={() => open(<Escolher g={g} />)}>
                      {q.length < c ? `Escolher ${c - q.length}` : 'Trocar'}
                    </button>
                  )}
                </h3>
                <div className="gcs">
                  {q.map((t) => (
                    <Gc key={tid(t)} g={deTL(s, t)} pool={P} />
                  ))}
                  {!q.length && !c && <p className="vaz">Nenhuma deste caminho.</p>}
                </div>
              </div>
            );
          })}
          {m === 0 && <p className="vaz">As primeiras técnicas chegam no nível 3.</p>}
          {prox && m > 0 && (
            <p className="di">
              O {m + 1}º grau chega no nível {prox}.
            </p>
          )}
        </section>
      )}
      <section>
        <div className="lin mb-3">
          <h2 className="tth">Criadas por você</h2>
          <button
            className="b s ml-auto"
            onClick={() => open(<Criar tp="estilo" g={Math.max(1, m)} />)}
          >
            Criar um golpe
          </button>
        </div>
        <div className="gcs">
          {s.prp.map((t) => (
            <Gc
              key={t.id}
              g={deTc(s, t)}
              pool={P}
              ed={() => open(<Criar id={t.id} tp="estilo" g={t.g} />)}
            />
          ))}
        </div>
        {!s.prp.length && (
          <p className="vaz">
            Golpe próprio é regra da casa: usa a conta que o livro dá para as frutas, pagando com
            energia. Combine com o mestre.
          </p>
        )}
      </section>
      <Pn
        t="Características"
        end={
          <button className="b s" onClick={() => setTudo(!tudo)}>
            {tudo ? 'Só as que tenho' : 'Até o nível 20'}
          </button>
        }
      >
        {!s.px.e?.so && <Carac k={e.k} ate={tudo ? 20 : s.nv} nv={s.nv} />}
      </Pn>
      <Pn
        t="Maestria especial"
        i={() =>
          open(
            <Info t="Maestria especial">
              <p>
                Regra opcional do livro, na página 104. Só uma por personagem, com requisitos e a
                bênção do mestre. No lugar de um incremento, você aprende uma característica dela.
              </p>
            </Info>,
          )
        }
      >
        <div className="cnl">
          {MAES.map(([k, n, x, , pg]) => (
            <button
              key={k}
              className={s.mae === k ? 'on' : ''}
              aria-pressed={s.mae === k}
              onClick={() => up('maestria', (z) => ({ ...z, mae: z.mae === k ? '' : k }))}
            >
              <b>{n}</b>
              <small>
                {x}. Pág. {pg}
              </small>
            </button>
          ))}
        </div>
        {tMae(s).length > 0 && (
          <div className="gcs mt-4">
            {tMae(s).map((t) => {
              const k = tid(t),
                on = s.tec.includes(k);
              return on ? (
                <Gc key={k} g={deTL(s, t)} pool={P} />
              ) : (
                <button
                  key={k}
                  className="gc fan"
                  onClick={() => up('técnica', (x) => ({ ...x, tec: [...x.tec, k] }))}
                >
                  <b>{t[2]}</b>
                  <small>{t[1]}º grau. Aprender</small>
                </button>
              );
            })}
          </div>
        )}
      </Pn>
    </>
  );
}
/* ---------- criador de técnicas ---------- */
export function Criar({ id, tp, g }: { id?: string; tp: Tc['tp']; g: number }) {
  const { s, up, close, toast } = useApp(),
    fr = tp !== 'estilo',
    L = fr ? s.fru.tc : s.prp,
    [t, setT] = useState<Tc>(
      () => L.find((q) => q.id === id) ?? nova(tp, g, fr ? s.fru.dt : 'Concussão'),
    ),
    m = (o: Partial<Tc>) => setT((x) => ({ ...x, ...o })),
    c = custo(t),
    M = lim(t),
    er = erros(t),
    ef = (k: string, n: number) =>
      setT((x) => {
        const e = { ...x.ef };
        if (n) e[k] = n;
        else delete e[k];
        return { ...x, ef: e };
      }),
    re = (k: string, n: number) =>
      setT((x) => {
        const e = { ...x.re };
        if (n) e[k] = n;
        else delete e[k];
        return { ...x, re: e };
      }),
    P = fr ? 'PU' : 'PE',
    aux = t.tp === 'aux',
    [ab, setAb] = useState('Controle'),
    mx = fr ? 5 : 6,
    q = Math.min(1, c / M);
  const salva = () => {
    up('técnica', (x) => {
      const n = { ...t, n: t.n.trim() || `${fr && x.fru.r ? `${x.fru.r}-${x.fru.r} ` : ''}Golpe` },
        f = (l: Tc[]) =>
          l.some((z) => z.id === n.id) ? l.map((z) => (z.id === n.id ? n : z)) : [...l, n];
      return fr ? { ...x, fru: { ...x.fru, tc: f(x.fru.tc) } } : { ...x, prp: f(x.prp) };
    });
    close();
    toast('Técnica guardada');
  };
  return (
    <Mod
      t={id ? 'Mudar a técnica' : aux ? 'Técnica auxiliar' : 'Criar técnica'}
      w={900}
      foot={
        <>
          {id && (
            <button
              className="b per"
              onClick={() => {
                up('técnica', (x) =>
                  fr
                    ? { ...x, fru: { ...x.fru, tc: x.fru.tc.filter((z) => z.id !== id) } }
                    : { ...x, prp: x.prp.filter((z) => z.id !== id) },
                );
                close();
              }}
            >
              Apagar
            </button>
          )}
          <button className="b p gr" onClick={salva}>
            {er.length ? 'Guardar mesmo assim' : 'Guardar'}
          </button>
        </>
      }
    >
      <div className="ctc">
        <div className="grid gap-5">
          <Fd l="Nome do golpe">
            <Tx
              v={t.n}
              placeholder={fr && s.fru.r ? `${s.fru.r}-${s.fru.r} no...` : 'Grite bem alto'}
              on={(n) => m({ n })}
            />
          </Fd>
          {!aux && (
            <Esc
              l="Grau"
              o={Array.from(
                { length: mx },
                (_, i) => [i + 1, `${i + 1}º, até ${CUSTO[i + 1]}`] as [number, string],
              )}
              v={t.g}
              on={(n) =>
                m({
                  g: n,
                  d: Math.min(t.d, CUSTO[n]),
                  ac: n === 1 ? 'V' : t.ac === 'V' ? 'A' : t.ac,
                })
              }
            />
          )}
          <Esc
            l="Quem é atingido"
            o={ALVS.map((a) => [a[0], aux ? a[1] : `${a[1]}, d${a[2]}`] as [Tc['alv'], string])}
            v={t.alv}
            on={(alv) =>
              m({
                alv,
                fm: alv === 'area' ? 'cone' : alv === 'um' ? 'linha' : t.fm,
                tr: alv === 'um' ? t.tr : t.tr || 'des',
              })
            }
          />
          {(t.alv === 'um' || t.alv === 'area') && (
            <Esc
              l="Formato"
              o={
                (t.alv === 'um'
                  ? [
                      ['toque', 'No toque'],
                      ['linha', 'À distância'],
                    ]
                  : [
                      ['cone', 'Cone'],
                      ['esfera', 'Esfera ou cilindro'],
                    ]) as [Tc['fm'], string][]
              }
              v={t.fm}
              on={(fm) => m({ fm })}
            />
          )}
          {!aux && (
            <div className="lin ali">
              <Ps
                l={`Dados de dano, d${dado(t)}`}
                v={t.d}
                a={0}
                b={CUSTO[t.g]}
                on={(d) => m({ d })}
              />
              {t.d > 0 && (
                <div>
                  <p className="lab">Tipo</p>
                  <select
                    value={t.dt}
                    aria-label="Tipo de dano"
                    onChange={(e) => m({ dt: e.target.value })}
                  >
                    {[...new Set([t.dt, ...DTS])].map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
          <div>
            <p className="lab">Condições, no máximo 2</p>
            <div className="lin">
              {Object.entries(COND)
                .filter(([, v]) => v[0])
                .map(([n, v]) => (
                  <Tag
                    key={n}
                    l={
                      <>
                        {n} <b>{v[0]}</b>
                      </>
                    }
                    on={t.co.includes(n)}
                    x={() =>
                      m({
                        co: t.co.includes(n) ? t.co.filter((z) => z !== n) : [...t.co, n].slice(-2),
                        tr: t.tr || 'con',
                      })
                    }
                  />
                ))}
            </div>
          </div>
          {(t.co.length > 0 || t.alv !== 'um') && (
            <Esc
              l="O alvo resiste com"
              o={[['', 'Nada'], ...ABS.map((a) => [a.k, a.n])] as [Tc['tr'], string][]}
              v={t.tr}
              on={(tr) => m({ tr })}
            />
          )}
          <div>
            <div className="sgm mb-3">
              {[...EFS.map((e) => e[0]), 'Baratear'].map((n) => (
                <button key={n} className={ab === n ? 'on' : ''} onClick={() => setAb(n)}>
                  {n}
                </button>
              ))}
            </div>
            <div className="efs">
              {(ab === 'Baratear' ? REDS : EFS.find((e) => e[0] === ab)![1]).map((e) => {
                const r = ab === 'Baratear',
                  v = (r ? t.re : t.ef)[e.k] ?? 0,
                  f = r ? re : ef,
                  p = e.c(v || 1, t);
                return (
                  <div key={e.k} className={v ? 'on' : ''}>
                    <span>
                      <b>{e.n}</b>
                      <small>{e.x}</small>
                    </span>
                    <em>
                      {r ? '−' : '+'}
                      {p}
                    </em>
                    {e.m > 1 ? (
                      <Ps h l={e.n} v={v} a={0} b={e.m} on={(n) => f(e.k, n)} />
                    ) : (
                      <button
                        className={`b s${v ? ' sel' : ''}`}
                        aria-pressed={!!v}
                        onClick={() => f(e.k, v ? 0 : 1)}
                      >
                        {v ? 'Tirar' : 'Pôr'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <Fd l="Como ela é, na sua cabeça">
            <Tx area rows={2} v={t.x} on={(x) => m({ x })} />
          </Fd>
        </div>
        <aside className={`mdz${er.length ? ' er' : ''}`}>
          <p className="mdt">{t.n || 'Sem nome'}</p>
          <div className="mdc">
            <b>{c}</b>
            <span>
              de {M} {P}
            </span>
          </div>
          <div className="mdb">
            <i style={{ width: `${q * 100}%` }} />
          </div>
          <ul>
            <li>{dano(t) ? `${dano(t)} ${t.dt}` : 'Sem dano'}</li>
            <li>{alcance(t)}</li>
            <li>{AC[t.ac]}</li>
            {t.co.map((n) => (
              <li key={n}>{n}</li>
            ))}
            {efeitos(t).map((n) => (
              <li key={n}>{n}</li>
            ))}
            {soma(t) !== c && <li>Sem os descontos custaria {soma(t)}</li>}
          </ul>
          {er.map((x) => (
            <p key={x} className="avs">
              {x}.
            </p>
          ))}
          {!er.length && (
            <p className="ok2">
              <Ic n="check-mark" s={18} />
              Dentro da regra
            </p>
          )}
          <div className="lin">
            {(aux ? ['B', 'R'] : t.g === 1 ? ['V', 'B', 'R'] : t.ef.rap ? ['B', 'R'] : ['A']).map(
              (a) => (
                <button
                  key={a}
                  className={`b s${t.ac === a ? ' sel' : ''}`}
                  onClick={() => m({ ac: a as 'A' })}
                >
                  {AC[a]}
                </button>
              ),
            )}
          </div>
        </aside>
      </div>
    </Mod>
  );
}
/* ---------- fruta ---------- */
export const deFr = (f: Fr, nv: number): Fru => ({
  ...F0(),
  t: f.t,
  n: f.n,
  r: f.r,
  o: f.o,
  x: f.x,
  f: f.f,
  dt: f.dt,
  c: f.c,
  p: f.p,
  tr: f.tr ?? [],
  es: f.es ?? [],
  an: f.an ?? [],
  pt: f.pt ?? [],
  tc: tipo(f.t)?.tec ? kit(f, nv, 0) : [],
});
const come = (x: S, f: Fru): S => {
  const y = segue(x, { ...x, fru: f });
  return log({ ...y, pu: puM(y) }, 'Comeu uma Akuma no Mi', f.n, '', 'c');
};
export function Catalogo({ on }: { on?: (f: Fr) => void }) {
  const { open } = useApp(),
    [q, setQ] = useState(''),
    [t, setT] = useState<string>(''),
    l = CATA.filter((f) => (!t || f.t === t) && hit(q, f.n, f.o, f.x)),
    pega = (f: Fr) => {
      if (on) return on(f);
      open(<VerFr f={f} />);
    };
  return (
    <Mod t="Frutas" w={900}>
      <div className="lin mb-4">
        <Busca v={q} on={setQ} />
        <button className={`b s${!t ? ' sel' : ''}`} onClick={() => setT('')}>
          Todas
        </button>
        {TIPOS.map((z) => (
          <button key={z.k} className={`b s${t === z.k ? ' sel' : ''}`} onClick={() => setT(z.k)}>
            {z.n}
          </button>
        ))}
        <button className="b s p" onClick={() => pega(um(l.length ? l : CATA))}>
          Sortear
        </button>
      </div>
      <div className="ctg">
        {l.map((f) => (
          <button key={f.n} onClick={() => pega(f)}>
            <Fruta n={f.n} c={f.c} s={92} />
            <span>
              <b>{f.n}</b>
              <em>
                {f.o}. {tipo(f.t)!.n}
              </em>
              <small>{f.x}.</small>
              {f.meu && <small className="di">Criada para esta ficha</small>}
            </span>
          </button>
        ))}
      </div>
      {!l.length && <p className="vaz">Nenhuma com esse nome.</p>}
    </Mod>
  );
}
export function CriarFruta({ ini, on }: { ini?: Fru; on?: (f: Fru) => void }) {
  const { s, up, close, tela, toast } = useApp(),
    nw = on ? !ini : !s.fru.t,
    [f, setF] = useState<Fru>(() =>
      ini ? ini : nw ? { ...F0(), t: 'par', p: [['Habilidade Específica', '']] } : s.fru,
    ),
    [ps, setPs] = useState(0),
    m = (o: Partial<Fru>) => setF((x) => ({ ...x, ...o })),
    T = tipo(f.t)!,
    PS = [
      'Tipo',
      'Nome e poder',
      ...(T.tec ? ['Propriedades'] : []),
      ...(T.pt ? ['Traços do bicho'] : []),
      ...(T.pt && !T.tec ? ['Points'] : []),
    ],
    cur = PS[ps] ?? PS[0],
    tg = (k: 'tr' | 'es' | 'an' | 'pt', n: string, mx: number) =>
      m({ [k]: f[k].includes(n) ? f[k].filter((q) => q !== n) : [...f[k], n].slice(-mx) }),
    pred = f.es.includes('Predador'),
    mxE = f.t === 'anc' ? (pred ? 2 : 3) : pred ? 4 : 5;
  const fim = () => {
    const r = f.r || (f.n.split(/[-\s]/)[0] ?? ''),
      z = { ...f, r };
    if (on) {
      on(z);
      close();
      return;
    }
    up('fruta', (x) => (nw ? come(x, z) : segue(x, { ...x, fru: z })));
    close();
    if (nw)
      tela({
        t: z.n || 'Fruta sem nome',
        x: 'Gosto horrível. Adeus, natação',
        c: 'ouro',
        i: 'trophy',
      });
  };
  return (
    <Mod
      t={nw ? 'Criar uma fruta' : 'Mudar a fruta'}
      w={860}
      foot={
        <>
          {ps > 0 && (
            <button className="b" onClick={() => setPs(ps - 1)}>
              Voltar
            </button>
          )}
          {ps < PS.length - 1 ? (
            <button className="b p gr" onClick={() => setPs(ps + 1)}>
              Seguir
            </button>
          ) : (
            <button className="b p gr" onClick={fim}>
              {nw && !on ? 'Dar a mordida' : 'Guardar'}
            </button>
          )}
        </>
      }
    >
      <div className="cfr">
        <aside>
          <Fruta n={f.n || 'Nova fruta'} c={f.c} s={190} cl="flu" img={f.img} />
          <b>{f.n || 'Sem nome'}</b>
          <small>{T.n}</small>
          <div className="lin centro">
            <input
              type="color"
              aria-label="Cor da casca"
              value={f.c[0]}
              onChange={(e) => m({ c: [e.target.value, f.c[1]] })}
            />
            <input
              type="color"
              aria-label="Cor dos riscos"
              value={f.c[1]}
              onChange={(e) => m({ c: [f.c[0], e.target.value] })}
            />
          </div>
          <button
            className="b s"
            onClick={async () => {
              const a = await pick('image/*');
              if (a)
                try {
                  m({ img: await photo(a) });
                } catch (e) {
                  toast((e as Error).message);
                }
            }}
          >
            Pôr imagem
          </button>
          {f.img && (
            <button className="lk" onClick={() => m({ img: undefined })}>
              Usar o desenho
            </button>
          )}
        </aside>
        <div className="grid gap-4 cnt">
          <div className="pas">
            {PS.map((n, i) => (
              <button
                key={n}
                className={i === ps ? 'on' : i < ps ? 'ok' : ''}
                onClick={() => setPs(i)}
              >
                {n}
              </button>
            ))}
          </div>
          {cur === 'Tipo' && (
            <div className="cnl um">
              {TIPOS.map((q) => (
                <button
                  key={q.k}
                  className={f.t === q.k ? 'on' : ''}
                  onClick={() =>
                    m({ t: q.k, p: q.tec && !f.p.length ? [[PROPS[q.k][0][0], '']] : f.p })
                  }
                >
                  <b>{q.n}</b>
                  <small>
                    {q.x}. Pág. {q.pg}
                  </small>
                </button>
              ))}
            </div>
          )}
          {cur === 'Nome e poder' && (
            <>
              <Fd l="O poder em uma palavra. Exemplo: sino, maré, costura">
                <Tx v={f.o} on={(o) => m({ o })} />
              </Fd>
              <div className="g2">
                <Fd l="A sílaba que repete. Exemplo: Kane">
                  <Tx v={f.r} on={(r) => m({ r, n: r ? `${r}-${r} no Mi` : f.n })} />
                </Fd>
                <Fd l="Nome da fruta">
                  <Tx v={f.n} on={(n) => m({ n })} />
                </Fd>
              </div>
              <Fd l="O que ela faz">
                <Tx area rows={3} v={f.x} on={(x) => m({ x })} />
              </Fd>
              <Fd l="Fraqueza ou inimigo natural">
                <Tx v={f.f} placeholder="Além do mar e da kairoseki" on={(z) => m({ f: z })} />
              </Fd>
              <Fd l="Dano que ela causa">
                <select value={f.dt} onChange={(e) => m({ dt: e.target.value })}>
                  {DTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </Fd>
            </>
          )}
          {cur === 'Propriedades' && (
            <>
              <p>Até duas. O que cada uma faz, você escreve, e o mestre aprova.</p>
              {PROPS[f.t].map(([n, x]) => {
                const i = f.p.findIndex((q) => q[0] === n),
                  on = i >= 0;
                return (
                  <div key={n} className={`prp${on ? ' on' : ''}`}>
                    <Tg
                      l={n}
                      x={x}
                      v={on}
                      on={(v) =>
                        m({
                          p: v
                            ? [...f.p, [n, ''] as [string, string]].slice(-2)
                            : f.p.filter((q) => q[0] !== n),
                        })
                      }
                    />
                    {f.p.map(
                      (q, j) =>
                        q[0] === n && (
                          <Tx
                            key={j}
                            area
                            rows={2}
                            aria-label={n}
                            placeholder="Descreva o seu"
                            v={q[1]}
                            on={(v) =>
                              m({
                                p: f.p.map((z, k) => (k === j ? [z[0], v] : z)) as [
                                  string,
                                  string,
                                ][],
                              })
                            }
                          />
                        ),
                    )}
                    {n === 'Habilidade Específica' && on && f.p.length < 2 && (
                      <button className="b s" onClick={() => m({ p: [...f.p, [n, '']] })}>
                        Pegar de novo
                      </button>
                    )}
                  </div>
                );
              })}
            </>
          )}
          {cur === 'Traços do bicho' && (
            <>
              <Fd l="Qual bicho?">
                <Tx v={f.o} on={(o) => m({ o })} />
              </Fd>
              <div>
                <p className="lab">
                  Comuns: {f.tr.length} de {T.com}
                </p>
                <div className="lin">
                  {COMUNS.map(([n, x]) => (
                    <button
                      key={n}
                      className={`tg${f.tr.includes(n) ? ' on' : ''}`}
                      title={x}
                      onClick={() => tg('tr', n, T.com)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                {f.tr.map((n) => (
                  <p key={n} className="tl">
                    <b>{n}.</b> {COMUNS.find((q) => q[0] === n)?.[1]}.
                  </p>
                ))}
              </div>
              <div>
                <p className="lab">
                  Específicos: {f.es.length} de {mxE}
                  {pred ? ', com Predador' : ''}
                </p>
                <div className="lin">
                  {ESPEC.map(([n, x]) => (
                    <button
                      key={n}
                      className={`tg${f.es.includes(n) ? ' on' : ''}`}
                      title={x}
                      onClick={() => tg('es', n, n === 'Predador' ? (f.t === 'anc' ? 2 : 4) : mxE)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                {f.es.map((n) => (
                  <p key={n} className="tl">
                    <b>{n}.</b> {ESPEC.find((q) => q[0] === n)?.[1]}.
                  </p>
                ))}
              </div>
              {f.t !== 'zoa' && (
                <div>
                  <p className="lab">
                    Ancestrais: {f.an.length} de 3{f.t === 'mit' ? ', no lugar de específicos' : ''}
                  </p>
                  <div className="lin">
                    {ANCES.map(([n, x]) => (
                      <button
                        key={n}
                        className={`tg${f.an.includes(n) ? ' on' : ''}`}
                        title={x}
                        onClick={() => tg('an', n, 3)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  {f.an.map((n) => (
                    <p key={n} className="tl">
                      <b>{n}.</b> {ANCES.find((q) => q[0] === n)?.[1]}.
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
          {cur === 'Points' && (
            <>
              <p>Cinco formas híbridas. Escolha as que combinam com o bicho: {f.pt.length} de 5.</p>
              <div className="cnl">
                {POINTS.map((p) => (
                  <button
                    key={p.n}
                    className={f.pt.includes(p.n) ? 'on' : ''}
                    aria-pressed={f.pt.includes(p.n)}
                    onClick={() => tg('pt', p.n, 5)}
                  >
                    <b>{p.n}</b>
                    <small>
                      {p.x}
                      {p.t && `. ${p.t}`}
                    </small>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </Mod>
  );
}
const seis = () =>
  TIPOS.flatMap((t) => {
    const l = CATA.filter((f) => f.t === t.k);
    return [...l].sort(() => Math.random() - 0.5).slice(0, t.k === 'par' ? 2 : 1);
  });
/** Uma fruta inteira, antes da mordida. */
export function VerFr({ f, foot }: { f: Fr; foot?: React.ReactNode }) {
  const { up, close, tela, s } = useApp(),
    T = tipo(f.t)!,
    l: [string, string[], [string, string][]][] = [
      ['Traços comuns', f.tr ?? [], COMUNS],
      ['Traços específicos', f.es ?? [], ESPEC],
      ['Traços ancestrais', f.an ?? [], ANCES],
    ],
    tc = T.tec ? kit(f, 20, 0) : [];
  return (
    <Mod
      t={f.n}
      w={760}
      foot={
        foot ?? (
          <button
            className="b p gr"
            onClick={() => {
              up('fruta', (x) => come(x, deFr(f, x.nv)));
              close();
              tela({ t: f.n, x: 'Gosto horrível. Adeus, natação', c: 'ouro', i: 'trophy' });
            }}
          >
            Dar a mordida
          </button>
        )
      }
    >
      <div className="frs">
        <Fruta n={f.n} c={f.c} s={170} cl="flu" />
        <div className="grid gap-2">
          <p className="di">
            {T.n}, {f.o.toLowerCase()}
          </p>
          <p className="lead">{f.x}.</p>
          <p>
            <b>Fraqueza.</b> {f.f}. Mar e kairoseki também.
          </p>
          {T.tec && (
            <p>
              <b>Dano.</b> {f.dt}
              {f.co && `, e pode deixar ${f.co}`}.
            </p>
          )}
          {f.p.map(([n, x], i) => (
            <p key={i} className="tl">
              <b>{n}.</b> {x}.
            </p>
          ))}
          {l
            .filter((q) => q[1].length)
            .map(([t, a, L]) => (
              <div key={t}>
                <p className="lab mt-2">{t}</p>
                {a.map((n) => (
                  <p key={n} className="tl">
                    <b>{n}.</b> {L.find((q) => q[0] === n)?.[1]}.
                  </p>
                ))}
              </div>
            ))}
          {(f.pt ?? []).length > 0 && (
            <div>
              <p className="lab mt-2">Points</p>
              {f.pt!.map((n) => (
                <p key={n} className="tl">
                  <b>{n}.</b> {POINTS.find((q) => q.n === n)?.x}.
                </p>
              ))}
            </div>
          )}
          {tc.length > 0 && (
            <div>
              <p className="lab mt-2">Técnicas de exemplo</p>
              {tc.map((q) => (
                <p key={q.id} className="tl">
                  <b>{q.n}.</b> {q.tp === 'aux' ? 'Auxiliar' : `${q.g}º grau`}.{' '}
                  {[dano(q) && `${dano(q)} ${q.dt}`, alcance(q), ...q.co, ...efeitos(q)]
                    .filter(Boolean)
                    .join(', ')}
                  .
                </p>
              ))}
              <p className="di">Todas dá para mudar depois.</p>
            </div>
          )}
          {f.meu && <p className="di">Criada para esta ficha.</p>}
        </div>
      </div>
      {void s}
    </Mod>
  );
}
export function Fr1() {
  const { s, up, open, tela } = useApp(),
    f = s.fru,
    T = tipo(f.t),
    [ex, setEx] = useState(seis);
  if (!f.t || !T)
    return (
      <section className="fvz">
        <Fruta n="Nenhuma ainda" c={['#8a3fc4', '#ffd23f']} s={210} cl="flu" />
        <div>
          <h1>Akuma no Mi</h1>
          <p>Uma mordida, um poder e nunca mais nadar. Escolha uma pronta ou invente a sua.</p>
          <div className="lin">
            <button className="b p gr" onClick={() => open(<CriarFruta />)}>
              Criar a minha
            </button>
            <button className="b gr" onClick={() => open(<Catalogo />)}>
              Ver todas as prontas: {CATA.length}
            </button>
          </div>
        </div>
        <div className="exf">
          <div className="lin mb-3">
            <h2 className="pq">Exemplos</h2>
            <button className="b s ml-auto" onClick={() => setEx(seis())}>
              Outras seis
            </button>
          </div>
          <div className="ctg">
            {ex.map((z) => (
              <button key={z.n} onClick={() => open(<VerFr f={z} />)}>
                <Fruta n={z.n} c={z.c} s={84} />
                <span>
                  <b>{z.n}</b>
                  <em>
                    {z.o}. {tipo(z.t)!.n}
                  </em>
                  <small>{z.x}.</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  const vg = T.tec ? vagas(s.nv, f.esp) : [],
    us = f.tc.length,
    zo = T.pt && !T.tec,
    larga = async () => {
      if (
        await askConfirm({
          title: 'Tirar a fruta?',
          message: 'As técnicas e os traços dela somem da ficha.',
          confirmLabel: 'Tirar',
          danger: true,
        })
      )
        up('fruta', (x) => segue(x, { ...x, fru: F0() }));
    };
  return (
    <section className="frc">
      <header>
        <Fruta n={f.n} c={f.c} s={168} cl="flu" img={f.img} />
        <div>
          <h1>{f.n || 'Fruta sem nome'}</h1>
          <p className="di">
            {T.n}
            {f.o && `, ${f.o.toLowerCase()}`}
          </p>
          <p>{f.x}</p>
          {f.f && (
            <p>
              <b>Fraqueza.</b> {f.f}. Mar e kairoseki também.
            </p>
          )}
          <div className="lin">
            <button className="b s" onClick={() => open(<CriarFruta />)}>
              Mudar
            </button>
            <button className="b s" onClick={() => open(<Catalogo />)}>
              Trocar por outra
            </button>
            <button className="lk" onClick={larga}>
              Tirar
            </button>
          </div>
        </div>
        <dl>
          <div>
            <dt>CD</dt>
            <dd>{cdF(s)}</dd>
          </div>
          <div>
            <dt>Acerto</dt>
            <dd>{sn(mdF(s))}</dd>
          </div>
          <div>
            <dt>{zo ? 'Energia' : 'Usuário'}</dt>
            <dd>
              {zo ? s.pe : s.pu}
              <small> de {zo ? peM(s) : puM(s)}</small>
            </dd>
          </div>
        </dl>
      </header>
      {T.pt && (
        <div className="fms">
          {(
            [
              ['o', 'Original', 'person'],
              ['h', 'Híbrida', 'werewolf'],
              ['a', 'Animal', 'paw-print'],
            ] as const
          ).map(([k, n, i]) => (
            <button
              key={k}
              className={f.fm === k ? 'on' : ''}
              aria-pressed={f.fm === k}
              onClick={() => {
                up('forma', (x) => ({ ...x, fru: { ...x.fru, fm: k } }));
                if (k !== 'o' && f.fm === 'o') tela({ t: n, x: f.n, c: 'ouro', i });
              }}
            >
              <Ic n={i} s={40} />
              {n}
            </button>
          ))}
        </div>
      )}
      {f.p.length > 0 && (
        <div className="g2">
          {f.p.map(([n, x], i) => (
            <p key={i} className="ntc">
              <b>{n}.</b> {x || 'Falta descrever.'}
            </p>
          ))}
        </div>
      )}
      {(f.tr.length > 0 || f.es.length > 0 || f.an.length > 0) && (
        <Pn t="Traços">
          <div className="crs">
            {[
              ...f.tr.map((n) => COMUNS.find((q) => q[0] === n)),
              ...f.es.map((n) => ESPEC.find((q) => q[0] === n)),
              ...f.an.map((n) => ANCES.find((q) => q[0] === n)),
            ]
              .filter(Boolean)
              .map((q) => (
                <p key={q![0]}>
                  <b>{q![0]}</b>
                  <span>{q![1]}</span>
                </p>
              ))}
          </div>
        </Pn>
      )}
      {f.pt.length > 0 && (
        <>
          <h2 className="tth">Points</h2>
          <div className="gcs">
            {f.pt.map((n) => {
              const p = POINTS.find((q) => q.n === n)!;
              return p.t && GRF[p.g!] <= s.nv ? (
                <Gc key={n} g={dePt(s, p)} pool={s.pe} x={p.x} />
              ) : (
                <div key={n} className="gc par">
                  <b>{n}</b>
                  <p className="gcx">
                    {p.x}
                    {p.t && `. ${p.t.split(':')[0]} chega no nível ${GRF[p.g!]}`}
                    {n === 'Heavy Point' && `. Agora: ${HEAVY[s.nv - 1]}`}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}
      {T.tec && (
        <>
          <div className="lin">
            <h2 className="tth">Técnicas</h2>
            <span className="chp">
              {us} de {vg.length}
            </span>
            <button
              className="b s ml-auto"
              onClick={() => {
                const v = vg[us] ?? [...vg].reverse().find((z) => z.tp !== 'aux') ?? vg[0];
                open(<Criar tp={v.tp} g={v.g} />);
              }}
            >
              Criar técnica
            </button>
            <button className="b s" onClick={() => open(<Criar tp="aux" g={1} />)}>
              Criar auxiliar
            </button>
            {us < vg.length && (
              <button
                className="b s p"
                onClick={() =>
                  up('técnicas', (x) => ({
                    ...x,
                    fru: {
                      ...x.fru,
                      tc: [
                        ...x.fru.tc,
                        ...kit({ r: x.fru.r || 'Fruta', dt: x.fru.dt }, x.nv, x.fru.esp).slice(
                          x.fru.tc.length,
                        ),
                      ],
                    },
                  }))
                }
              >
                Preencher as que faltam
              </button>
            )}
          </div>
          <div className="gcs">
            {f.tc.map((t) => (
              <Gc
                key={t.id}
                g={deTc(s, t)}
                pool={s.pu}
                x={t.tp === 'aux' ? 'Auxiliar' : `${t.g}º grau`}
                ed={() => open(<Criar id={t.id} tp={t.tp} g={t.g} />)}
              />
            ))}
          </div>
          {!f.tc.length && <p className="vaz">Nenhuma ainda. No seu nível cabem {vg.length}.</p>}
          <Pn
            t="Dedicação à fruta"
            i={() =>
              open(
                <Info t="Especialista">
                  <p>
                    Página 208. A escolha não tem volta. O parcial ganha técnicas a mais. O total
                    troca toda a energia por Pontos de Usuário, esquece as técnicas do estilo, usa o
                    1º grau de graça e soma Espírito no dano.
                  </p>
                </Info>,
              )
            }
          >
            <Esc
              l=""
              o={
                [
                  [0, 'Usuário comum'],
                  [1, 'Especialista parcial'],
                  [2, 'Especialista total'],
                ] as [0 | 1 | 2, string][]
              }
              v={f.esp}
              on={(esp) =>
                up('especialista', (x) => {
                  const y = segue(x, { ...x, fru: { ...x.fru, esp } });
                  return {
                    ...y,
                    pe: Math.min(y.pe, peM(y)),
                    pu: esp === 2 ? puM(y) : Math.min(y.pu, puM(y)),
                  };
                })
              }
            />
          </Pn>
        </>
      )}
    </section>
  );
}
const GRF = [0, 1, 5, 10, 15, 20];
/* ---------- haki ---------- */
function Haki() {
  const { s, up, open, tela } = useApp(),
    D = desp(s),
    M = paM(s),
    U = paU(s),
    rs = M - U,
    poe = (k: 'arm' | 'obs' | 'rei', n: number) =>
      up('haki', (x) => ({ ...x, hk: { ...x.hk, [k]: n } })),
    pri = Math.max(s.hk.arm, s.hk.obs);
  return (
    <section className="hks">
      <div className="lin">
        <h1 className="tth g">Haki</h1>
        {D && (
          <span className="chp">
            {rs} {rs === 1 ? 'ponto' : 'pontos'} para usar
          </span>
        )}
        <IB
          n="info"
          t="Como funciona"
          on={() =>
            open(
              <Info t="Haki">
                <p>
                  Desperta no nível 12, com 2 pontos por nível. Seu Haki principal vai até o fim. O
                  outro para no 7, até você superar o limite lutando contra um perito.
                </p>
                <p>
                  No começo de cada luta, inexperiente testa Espírito CD 15 para usar. Treinado
                  testa CD 12 e, se falhar, usa um só. Perito não testa.
                </p>
                <p className="di">Página 214.</p>
              </Info>,
            )
          }
        />
        {D && (
          <button
            className="b s ml-auto"
            onClick={() =>
              open(
                <Teste
                  t="Controlar o Haki"
                  n={
                    pri >= 8
                      ? 'perito não precisa'
                      : pri >= 4
                        ? 'Espírito, CD 12'
                        : 'Espírito, CD 15'
                  }
                  b={Math.floor((val(s, 'esp') - 10) / 2)}
                />,
              )
            }
          >
            Teste do começo da luta
          </button>
        )}
      </div>
      {!D ? (
        <div className="hkv">
          <Ic n="third-eye" s={110} />
          <p className="lead">Dormindo. Desperta no nível 12, ou quando o mestre quiser.</p>
          {M > 0 && <p>Você já juntou {M} de Ambição.</p>}
          <button
            className="b p gr"
            onClick={() => {
              up('haki', (x) => ({ ...x, hk: { ...x.hk, tem: true, ex: x.hk.ex + 1 } }));
              tela({ t: 'Despertou', x: 'O ar ficou pesado', c: 'ouro', i: 'third-eye' });
            }}
          >
            O mestre deixou: despertar agora
          </button>
        </div>
      ) : (
        <>
          <div className="hkg">
            {HAKI.map((h) => {
              const v = s.hk[h.k],
                tr = h.k === 'rei' && !s.reiT,
                sec = h.k !== 'rei' && s.hk.pr !== h.k,
                lm = h.t.length;
              return (
                <article key={h.k} className={`hk h-${h.k}${tr ? ' tr' : ''}`}>
                  <header>
                    <Ic n={h.i} s={52} />
                    <div>
                      <h2>{h.n}</h2>
                      <small>
                        {h.j}.{' '}
                        {tr
                          ? 'Trancado'
                          : h.k === 'rei'
                            ? v >= 5
                              ? 'Perito'
                              : v >= 1
                                ? 'Treinado'
                                : 'Sem controle'
                            : stg(v)}
                      </small>
                    </div>
                    {h.k !== 'rei' && (
                      <button
                        className={`b s${!sec ? ' sel' : ''}`}
                        onClick={() =>
                          up('haki', (x) => ({ ...x, hk: { ...x.hk, pr: h.k as 'arm' } }))
                        }
                      >
                        {sec ? 'Tornar principal' : 'Principal'}
                      </button>
                    )}
                  </header>
                  <p>{h.x}</p>
                  {tr ? (
                    <button
                      className="b"
                      onClick={() => {
                        up('haki', (x) => ({ ...x, reiT: true }));
                        tela({ t: 'Haki do Rei', x: 'Um em milhões', c: 'ouro', i: 'queen-crown' });
                      }}
                    >
                      O mestre disse que eu tenho
                    </button>
                  ) : (
                    <ol>
                      {h.t.map(([n, x], i) => {
                        const on = i < v,
                          px = i === v,
                          bl = sec && i >= 7;
                        return (
                          <li
                            key={n}
                            className={`${on ? 'on' : px ? 'px' : ''}${[0, 3, 7].includes(i) && h.k !== 'rei' ? ' st' : ''}`}
                          >
                            <button
                              disabled={!on && rs < i + 1 - v}
                              onClick={() => {
                                if (on && i === v - 1) poe(h.k, i);
                                else if (!on) {
                                  poe(h.k, i + 1);
                                  if (i + 1 === lm)
                                    tela({
                                      t: n,
                                      x: `Haki ${h.k === 'arm' ? 'do' : h.k === 'obs' ? 'da' : 'do'} ${h.n}`,
                                      c: 'ouro',
                                      i: h.i,
                                    });
                                }
                              }}
                              aria-pressed={on}
                            >
                              <i>{i + 1}</i>
                              <span>
                                <b>{n}</b>
                                <small>
                                  {x}
                                  {bl && !on && '. Só superando o limite'}
                                </small>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </article>
              );
            })}
          </div>
          <div className="lin ali">
            <Ps
              l="Pontos dados pelo mestre"
              v={s.hk.ex}
              a={0}
              b={40}
              on={(v) => up('campo haki', (x) => ({ ...x, hk: { ...x.hk, ex: v } }))}
            />
            {s.reiT && (
              <button
                className="lk"
                onClick={() => up('haki', (x) => ({ ...x, reiT: false, hk: { ...x.hk, rei: 0 } }))}
              >
                Tirar o Haki do Rei
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
export function Poderes() {
  return (
    <>
      <Fr1 />
      <Haki />
    </>
  );
}
export { ALVS };
export type { Tf };
