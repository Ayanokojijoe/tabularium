/* Criação guiada, começando pelo lado. */
import { useState } from 'react';
import { ABS, ESTILOS, FUNCS, PERS, PROFS, RACAS, UNID, FMAR, type Ab } from './dados';
import {
  PAD,
  bandoA,
  cheia,
  crT,
  epiA,
  est,
  inicio,
  ix,
  nomeA,
  ordem,
  prf,
  pvM,
  r4,
  raca,
  sn,
  val,
  md,
  desl,
  type S,
} from './calc';
import { Divisa, Jolly } from './arte';
import { Simb } from './simb';
import { Fd, Ic, Ln, Mod, Ps, Tx, useApp } from './ui';
import { BlocoRaca, Carac, Inicio, TabEst, TabEsts, TabRacas } from './Blocos';
import { Oficios, PnT, Propria, Sonho, TabOf, Treinos } from './Pessoa';
import { Fr1 } from './Poderes';
import { CULT } from './banco1';
import { Foto } from './Ficha';
const PS = [
  'Lado',
  'Raça',
  'Estilo',
  'Habilidades',
  'Ofícios',
  'Sonho',
  'Jeito',
  'Treinos',
  'Fruta',
  'Pronto',
];
export function Guia() {
  const { s, up, go, tela, open } = useApp(),
    [p, setP] = useState(!s.rc ? 0 : !s.est ? 2 : !s.pf ? 3 : 9),
    [pool, setPool] = useState<number[]>(PAD),
    [sel, setSel] = useState<number | null>(null),
    m = s.lado === 'm',
    e = est(s.est),
    r = raca(s.rc),
    pr = prf(s.pf),
    set = (o: Partial<S>, l = 'criação') => up(l, (x) => ({ ...x, ...o })),
    aj = s.aj.reduce((a, b) => a + b, 0),
    hum = s.rc === 'humano',
    T = hum ? 5 : 4,
    extraP = hum ? 3 : s.rc === 'meio' ? 2 : 0;
  const esP = s.ps.filter((k) => e?.ps.includes(k)).length,
    totP = (e?.np ?? 0) + (pr ? (pr.k === 'nenhuma' ? 4 : 2) : 0) + extraP,
    anda = (n: number) => {
      setP(n);
      scrollTo(0, 0);
    },
    okH = aj === T;
  const fim = () => {
    up('criação', (x) => cheia(x.ws.length ? x : inicio(x)));
    go('ficha');
    tela({
      t: s.nome || 'Ao mar',
      x: m ? 'Apresente-se ao quartel' : 'A aventura começa',
      c: 'ini',
      i: m ? 'anchor' : 'pirate-flag',
    });
  };
  return (
    <div className="gui">
      <nav className="gpa" aria-label="Passos">
        {PS.map((n, i) => (
          <button
            key={n}
            className={i === p ? 'on' : i < p ? 'ok' : ''}
            aria-current={i === p ? 'step' : undefined}
            onClick={() => anda(i)}
          >
            <i>{i < p ? <Ln n="ok" s={17} /> : i + 1}</i>
            <span>{n}</span>
          </button>
        ))}
      </nav>
      {p === 0 && (
        <section>
          <h1 className="tth g">De que lado você está?</h1>
          <p className="lead">Dá para trocar depois. No mar, muita gente troca.</p>
          <div className="lds">
            <button
              className={`ld pir${!m ? ' on' : ''}`}
              aria-pressed={!m}
              onClick={() => {
                up('lado', (x) => ({
                  ...x,
                  lado: 'p',
                  tema: x.tema.k === 'quartel' ? { k: 'mar' } : x.tema,
                }));
                anda(1);
              }}
            >
              <Simb k="p" l="" h={190}>
                <Jolly j={s.jr} s={210} nu />
              </Simb>
              <b>Pirata</b>
              <span>
                Um bando, uma bandeira e um preço pela sua cabeça. A recompensa sobe com as suas
                façanhas.
              </span>
            </button>
            <button
              className={`ld mar${m ? ' on' : ''}`}
              aria-pressed={m}
              onClick={() => {
                up('lado', (x) => ({
                  ...x,
                  lado: 'm',
                  tema: x.tema.k === 'mar' ? { k: 'quartel' } : x.tema,
                }));
                anda(1);
              }}
            >
              <Simb k="m" l="" h={150}>
                <Divisa p={11} s={180} />
              </Simb>
              <b>Marinha</b>
              <span>
                Um uniforme, uma patente e uma ideia de justiça. Os méritos viram promoção.
              </span>
            </button>
          </div>
        </section>
      )}
      {p === 1 && (
        <section>
          <h1 className="tth g">Sua raça</h1>
          <div className="crt">
            {RACAS.map((q) => (
              <button
                key={q.k}
                className={s.rc === q.k ? 'on' : ''}
                aria-pressed={s.rc === q.k}
                onClick={() =>
                  set({ rc: q.k, vr: q.vr?.[0].k ?? '', aj: s.rc === q.k ? s.aj : [0, 0, 0, 0, 0] })
                }
              >
                <Ic n={q.i} s={64} />
                <b>{q.n}</b>
                <small>
                  {q.pv} de vida, {String(q.ds).replace('.', ',')} m
                </small>
              </button>
            ))}
          </div>
          <div className="lin mt-4">
            <button
              className="b"
              onClick={() =>
                open(
                  <Mod t="Comparar raças" w={1000}>
                    <TabRacas on={s.rc} />
                  </Mod>,
                )
              }
            >
              Comparar todas
            </button>
            <button className="b" onClick={() => open(<Propria k="r" />)}>
              {s.px.r ? `Mudar ${s.px.r.n || 'a minha'}` : 'Criar a minha raça'}
            </button>
          </div>
          {r && (
            <article className="dtl">
              <h2>{r.n}</h2>
              <p className="lead">{r.x}</p>
              {r.vr && (
                <>
                  <p className="lab mt-4">Variante</p>
                  <div className="cnl">
                    {r.vr.map((v) => (
                      <button
                        key={v.k}
                        className={s.vr === v.k ? 'on' : ''}
                        aria-pressed={s.vr === v.k}
                        onClick={() => set({ vr: v.k })}
                      >
                        <b>{v.n}</b>
                        <small>{v.x}</small>
                      </button>
                    ))}
                  </div>
                </>
              )}
              <BlocoRaca k={r.k} nu />
            </article>
          )}
        </section>
      )}
      {p === 2 && (
        <section>
          <h1 className="tth g">Como você luta?</h1>
          <div className="crt es">
            {ESTILOS.map((q) => (
              <button
                key={q.k}
                className={s.est === q.k ? 'on' : ''}
                aria-pressed={s.est === q.k}
                onClick={() =>
                  set({
                    est: q.k,
                    sub: q.sub?.o[0][0] ?? '',
                    tec: [],
                    ps: s.est === q.k ? s.ps : [],
                    ws: s.est === q.k ? s.ws : [],
                  })
                }
              >
                <Ic n={q.i} s={64} />
                <b>{q.n}</b>
                <small>
                  d{q.dv}. {q.pa}
                </small>
              </button>
            ))}
          </div>
          <div className="lin mt-4">
            <button
              className="b"
              onClick={() =>
                open(
                  <Mod t="Comparar estilos" w={1000}>
                    <TabEsts on={s.est} />
                  </Mod>,
                )
              }
            >
              Comparar todos
            </button>
            <button className="b" onClick={() => open(<Propria k="e" />)}>
              {s.px.e ? `Mudar ${s.px.e.n || 'o meu'}` : 'Criar o meu estilo'}
            </button>
          </div>
          {e && (
            <article className="dtl">
              <h2>{e.n}</h2>
              <p className="lead">{e.x}</p>
              <h3 className="sth">Como começa</h3>
              <Inicio k={e.k} />
              {e.sub && (
                <>
                  <p className="lab mt-4">{e.sub.t}</p>
                  <div className="cnl">
                    {e.sub.o.map(([k, n, x]) => (
                      <button
                        key={k}
                        className={s.sub === k ? 'on' : ''}
                        aria-pressed={s.sub === k}
                        onClick={() => set({ sub: k })}
                      >
                        <b>{n}</b>
                        <small>{x}</small>
                      </button>
                    ))}
                  </div>
                </>
              )}
              <h3 className="sth mt-5">Nível por nível</h3>
              <TabEst k={e.k} nv={s.nv} />
              <details className="dts mt-3">
                <summary>Todas as características, com descrição</summary>
                <Carac k={e.k} />
              </details>
              <p className="di mt-3">Página {e.pg}.</p>
            </article>
          )}
        </section>
      )}
      {p === 3 && (
        <section>
          <h1 className="tth g">Suas habilidades</h1>
          <p>
            Toque em um número e depois em uma habilidade.{' '}
            {e && (
              <button
                className="lk"
                onClick={() => {
                  const o = ordem(s.est),
                    so = [...pool].sort((a, b) => b - a),
                    b = [...s.bs];
                  o.forEach((k, i) => {
                    b[ix(k)] = so[i];
                  });
                  set({ bs: b });
                  setSel(null);
                }}
              >
                Distribuir para {e.n}
              </button>
            )}
          </p>
          <div className="pol">
            {pool.map((v, i) => (
              <button
                key={i}
                className={`${sel === i ? 'on' : ''}`}
                onClick={() => setSel(sel === i ? null : i)}
              >
                {v}
              </button>
            ))}
            <span className="lin">
              <button className={`b s${pool === PAD ? ' sel' : ''}`} onClick={() => setPool(PAD)}>
                Padrão
              </button>
              <button
                className="b s"
                onClick={() => {
                  setPool([r4(), r4(), r4(), r4(), r4()].sort((a, b) => b - a));
                  setSel(null);
                }}
              >
                Rolar 4d6
              </button>
            </span>
          </div>
          <div className="abg">
            {ABS.map((a, i) => (
              <div key={a.k} className={sel !== null ? 'al' : ''}>
                <button
                  onClick={() => {
                    if (sel === null) return;
                    const b = [...s.bs],
                      nv = pool[sel],
                      j = b.findIndex((q, z) => z !== i && q === nv);
                    if (
                      j >= 0 &&
                      pool.filter((q) => q === nv).length <=
                        b.filter((q, z) => z !== i && q === nv).length
                    )
                      b[j] = b[i];
                    b[i] = nv;
                    set({ bs: b });
                    setSel(null);
                  }}
                >
                  <Ic n={a.i} s={46} />
                  <b>{a.n}</b>
                  <strong>{sn(md(s, a.k))}</strong>
                  <small>{val(s, a.k)}</small>
                </button>
                <Ps
                  l="Raça"
                  v={s.aj[i]}
                  a={0}
                  b={aj >= T ? s.aj[i] : hum ? 3 : 2}
                  on={(v) => set({ aj: s.aj.map((q, j) => (j === i ? v : q)) }, 'campo aj')}
                />
              </div>
            ))}
          </div>
          <p className={okH ? 'di' : 'avs'}>
            {okH
              ? 'Ajuste de raça completo.'
              : `Ajuste de raça: distribua ${T}${aj ? `, faltam ${T - aj}` : ''}. Vale +2 e +2, ou +2, +1 e +1, ou +1 em quatro${hum ? ', mais 1 de Especialização' : ''}.`}
          </p>
          {hum && (
            <>
              <p className="lab mt-4">Resiliência humana: uma resistência a mais</p>
              <div className="lin">
                {ABS.filter((a) => !e?.res.includes(a.k)).map((a) => (
                  <button
                    key={a.k}
                    className={`b s${s.rs.includes(a.k) ? ' sel' : ''}`}
                    onClick={() => set({ rs: [a.k as Ab] })}
                  >
                    {a.n}
                  </button>
                ))}
              </div>
            </>
          )}
          <p className="ntc mt-4">
            {pvM(s)} de vida, CR {crT(s)}, {String(desl(s)).replace('.', ',')} m de deslocamento.
          </p>
        </section>
      )}
      {p === 4 && (
        <section>
          <h1 className="tth g">Seu ofício a bordo</h1>
          <div className="crt">
            {PROFS.map((q) => (
              <button
                key={q.k}
                className={s.pf === q.k ? 'on' : ''}
                aria-pressed={s.pf === q.k}
                onClick={() => set({ pf: q.k })}
              >
                <Ic n={q.i} s={56} />
                <b>{q.n}</b>
              </button>
            ))}
          </div>
          {pr && (
            <article className="dtl">
              <h2>{s.px.p?.n || pr.n}</h2>
              <p className="lead">{pr.x}</p>
              {pr.es.map(([n, x]) => (
                <p key={n} className="tl">
                  <b>{n}.</b> {x}.
                </p>
              ))}
              <details className="dts mt-3">
                <summary>Tudo o que este ofício faz</summary>
                <TabOf k={pr.k} i={0} />
              </details>
              <p className="di mt-2">Página {pr.pg}.</p>
            </article>
          )}
          <div className="clr mt-5">
            <Oficios />
          </div>
          {e && (
            <>
              <h2 className="tth mt-6">
                Perícias: {s.ps.length} de {totP}
              </h2>
              <p className="mb-3">
                Estilo: {e.np} da lista dele{e.ps.length < 14 && ` (${esP} escolhidas)`}.{' '}
                {pr &&
                  (pr.k === 'nenhuma'
                    ? 'Sem profissão: 4 quaisquer. '
                    : `${pr.n}: 2 da lista dele. `)}
                {extraP > 0 && `Raça: ${extraP} quaisquer.`}
              </p>
              <div className="pre">
                {PERS.map((q) => {
                  const on = s.ps.includes(q.k),
                    a = e.ps.length < 14 && e.ps.includes(q.k),
                    b = pr && pr.k !== 'nenhuma' && pr.ps.includes(q.k);
                  return (
                    <button
                      key={q.k}
                      className={on ? 'on' : ''}
                      aria-pressed={on}
                      onClick={() =>
                        set({ ps: on ? s.ps.filter((k) => k !== q.k) : [...s.ps, q.k] })
                      }
                    >
                      <b>{q.n}</b>
                      <small>
                        {ABS[ix(q.a)].n}
                        {(a || b) &&
                          `. ${[a && 'estilo', b && 'ofício'].filter(Boolean).join(' e ')}`}
                      </small>
                    </button>
                  );
                })}
              </div>
              {s.ps.length > totP && (
                <p className="avs mt-3">Você passou do número. Se o mestre deixou, tudo bem.</p>
              )}
            </>
          )}
        </section>
      )}
      {p === 5 && (
        <section>
          <h1 className="tth g">Por que você foi para o mar?</h1>
          <div className="g2 clr">
            <Sonho />
            <PnT k="cam" />
          </div>
        </section>
      )}
      {p === 6 && (
        <section>
          <h1 className="tth g">Seu jeito de ser</h1>
          <p className="mb-4">
            Escolha de 1 a 3 individualidades e a mesma quantidade de defeitos. O código de honra é
            opcional, e rende XP para quem cumpre. Em todos dá para criar o seu.
          </p>
          <div className="g2 clr">
            <PnT k="ind" />
            <PnT k="def" />
            <PnT k="cod" />
            {m && <PnT k="jus" />}
          </div>
        </section>
      )}
      {p === 7 && (
        <section>
          <h1 className="tth g">O que você já aprendeu</h1>
          <p className="mb-4">
            {CULT} No seu caso: {Math.max(0, 1 + Math.floor(Math.max(0, md(s, 'sab')) / 2))}{' '}
            {1 + Math.floor(Math.max(0, md(s, 'sab')) / 2) > 1 ? 'treinamentos' : 'treinamento'}. Na
            janela do treino, toque em Já sei.
          </p>
          <div className="clr">
            <Treinos />
          </div>
        </section>
      )}
      {p === 8 && (
        <section>
          <h1 className="tth g">Akuma no Mi</h1>
          <p className="mb-4">
            Só se o mestre deixar começar com uma. Quase todo mundo começa sem, e o livro sugere as
            mais simples. Sem fruta, siga em frente.
          </p>
          <div className="clr">
            <Fr1 />
          </div>
        </section>
      )}
      {p === 9 && (
        <section>
          <h1 className="tth g">Últimos retoques</h1>
          <div className="g2">
            <div className="grid gap-4">
              <div className="lin nw end">
                <Fd l="Nome" className="flex-1">
                  <Tx v={s.nome} on={(nome) => set({ nome }, 'campo nome')} />
                </Fd>
                <button className="b" onClick={() => set({ nome: nomeA() })}>
                  Sortear
                </button>
              </div>
              <div className="lin nw end">
                <Fd l="Epíteto" className="flex-1">
                  <Tx v={s.epi} on={(epi) => set({ epi }, 'campo epi')} />
                </Fd>
                <button className="b" onClick={() => set({ epi: epiA() })}>
                  Sortear
                </button>
              </div>
              {m ? (
                <>
                  <Fd l="Unidade">
                    <Tx v={s.uni} list="gun" on={(uni) => set({ uni }, 'campo uni')} />
                  </Fd>
                  <datalist id="gun">
                    {UNID.map((x) => (
                      <option key={x} value={x} />
                    ))}
                  </datalist>
                </>
              ) : (
                <div className="lin nw end">
                  <Fd l="Bando" className="flex-1">
                    <Tx v={s.band} on={(band) => set({ band }, 'campo bando')} />
                  </Fd>
                  <button className="b" onClick={() => set({ band: bandoA() })}>
                    Sortear
                  </button>
                </div>
              )}
              <Fd l="Função">
                <Tx v={s.fun} list="gfu" on={(fun) => set({ fun }, 'campo funcao')} />
              </Fd>
              <datalist id="gfu">
                {(m ? FMAR : FUNCS).map((x) => (
                  <option key={x} value={x} />
                ))}
              </datalist>
            </div>
            <article className="rsm">
              <span className="rsf">
                <Foto s={s} i={80} />
              </span>
              <h2>{s.nome || 'Sem nome'}</h2>
              <p>
                {[r?.n, e?.n, pr?.k !== 'nenhuma' && pr?.n].filter(Boolean).join(', ') ||
                  'Falta escolher'}
              </p>
              <p className="nm3">
                <b>{pvM(s)}</b> vida <b>{crT(s)}</b> CR
              </p>
              {!s.rc && <p className="avs">Falta a raça.</p>}
              {!s.est && <p className="avs">Falta o estilo.</p>}
              {s.rc && !okH && <p className="avs">Falta distribuir o ajuste de raça.</p>}
            </article>
          </div>
        </section>
      )}
      <footer className="gft">
        {p > 0 && (
          <button className="b gr" onClick={() => anda(p - 1)}>
            Voltar
          </button>
        )}
        <span className="mr-auto" />
        {p < 9 ? (
          <button className="b p gr" onClick={() => anda(p + 1)}>
            Seguir
          </button>
        ) : (
          <button className="b p gr" onClick={fim}>
            {m ? 'Assinar o alistamento' : 'Zarpar'}
          </button>
        )}
      </footer>
    </div>
  );
}
