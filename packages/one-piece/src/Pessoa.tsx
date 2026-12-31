/* Quem é o personagem: sonho, jeito de ser, código, ofícios e treinos. */
import { useState, type ReactNode } from 'react';
import { ABS, PROFS, XPS, type Ab } from './dados';
import { AJR, CODXP, CULT, PEDE } from './banco1';
import { NVP, PRO2, SEMP, TEMPO } from './banco3';
import {
  auxMax,
  est,
  ix,
  log,
  md,
  nmE,
  nmP,
  nmR,
  nomeG,
  nvXp,
  oficio,
  oficioA,
  prf,
  prof,
  raca,
  segue,
  sn,
  sonhoA,
  stepP,
  tR,
  uid,
  val,
  type Ck,
  type Px,
  type S,
} from './calc';
import { ROT, acheC, custoT, lista, novo, tem1, type Ct } from './catal';
import { Busca, Fd, IB, Ic, Mod, Pn, Ps, Tg, Tx, hit, useApp } from './ui';
import { Subir, Teste } from './Jogo';
import { XPND } from './escudo';
import { som } from './som';
type K = Exclude<Ck, 'loja'>;
const num = (t: string) => +t.replace(/\D/g, ''),
  pt = (n: number) => n.toLocaleString('pt-BR');
/** Põe ou tira um traço da ficha. */
const liga = (z: S, k: K, q: string): S => {
  const on = tem1(z, k).includes(q);
  if (k === 'ind' || k === 'def' || k === 'tre')
    return segue(z, {
      ...z,
      [k]: on ? z[k].filter((w) => w !== q) : [...z[k], q],
      ...(q === 'Ambição do Rei' && !on ? { reiT: true } : {}),
    });
  return { ...z, [k]: on ? '' : q };
};
/* ---------- criar o meu ---------- */
export function Meu({ k, era }: { k: K; era?: string }) {
  const { s, up, open, close } = useApp(),
    a = era ? s.cri[k].find((c) => c[0] === era) : undefined,
    [n, setN] = useState(a?.[0] ?? ''),
    [x, setX] = useState(a?.[1] ?? ''),
    [p, setP] = useState(a?.[2] || 5000),
    [dd, setDd] = useState(a?.[3] || 30),
    R = ROT[k],
    vai = () => {
      const m = n.trim();
      if (!m) return;
      up('criar ' + k, (z) => {
        let y = novo(z, k, k === 'tre' ? [m, x, p, dd] : [m, x], era);
        if (era && era !== m)
          y =
            k === 'ind' || k === 'def' || k === 'tre'
              ? { ...y, [k]: y[k].map((q) => (q === era ? m : q)) }
              : y[k] === era
                ? { ...y, [k]: m }
                : y;
        return tem1(y, k).includes(m) || k === 'tre' ? y : liga(y, k, m);
      });
      if (k === 'tre') open(<Esco k={k} />);
      else close();
    };
  return (
    <Mod
      t={era ? `Mudar ${era}` : `${R.f ? 'Minha' : 'Meu'} ${R.um}`}
      w={560}
      foot={
        <>
          {era && (
            <button
              className="b per"
              onClick={() => {
                up('criar', (z) => {
                  const y = tem1(z, k).includes(era) ? liga(z, k, era) : z;
                  return { ...y, cri: { ...y.cri, [k]: y.cri[k].filter((q) => q[0] !== era) } };
                });
                close();
              }}
            >
              Apagar
            </button>
          )}
          <button className="b p gr" disabled={!n.trim()} onClick={vai}>
            Guardar
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <Fd l="Nome">
          <Tx v={n} on={setN} />
        </Fd>
        <Fd l="O que é e o que faz">
          <Tx
            area
            rows={4}
            v={x}
            on={setX}
            placeholder={
              k === 'def'
                ? 'Desvantagem quando...'
                : k === 'ind'
                  ? 'Vantagem em...'
                  : 'Conte do seu jeito'
            }
          />
        </Fd>
        {k === 'tre' && (
          <div className="g2">
            <Fd l="Quantos dias leva">
              <input
                type="number"
                value={dd}
                onChange={(e) => setDd(Math.max(1, +e.target.value || 1))}
              />
            </Fd>
            <Fd l="Quanto XP custa">
              <input
                type="number"
                value={p}
                onChange={(e) => setP(Math.max(0, +e.target.value || 0))}
              />
            </Fd>
          </div>
        )}
        {k !== 'cam' && k !== 'jus' && k !== 'cod' && (
          <p className="di">
            Combine com o mestre. Se mexer em número, ajuste na própria perícia, na CR ou nos
            máximos.
          </p>
        )}
      </div>
    </Mod>
  );
}
/* ---------- escolher ---------- */
export function Esco({ k }: { k: K }) {
  const { s, up, open } = useApp(),
    [q, setQ] = useState(''),
    [g, setG] = useState(''),
    R = ROT[k],
    t = tem1(s, k),
    v1 = k === 'cod' || k === 'cam' || k === 'jus',
    pode = (c: Ct) => (k === 'tre' && !c.m ? podeT(s, c.c) : true);
  return (
    <Mod t={R.t} w={940}>
      <div className="lin mb-2">
        <Busca v={q} on={setQ} />
        {k === 'tre' &&
          (
            [
              ['', 'Todos'],
              ['g', 'Gerais'],
              ['a', 'Com arma'],
            ] as const
          ).map(([a, n]) => (
            <button key={a} className={`b s${g === a ? ' sel' : ''}`} onClick={() => setG(a)}>
              {n}
            </button>
          ))}
        <button className="b s p" onClick={() => open(<Meu k={k} />)}>
          Criar {R.f ? 'a minha' : 'o meu'}
        </button>
      </div>
      <p className="di mb-3">
        {R.q} {R.pg}.{!v1 && ` Você tem ${t.length}.`}
      </p>
      <div className="fch2">
        {lista(s, k)
          .filter((c) => (!g || c.tg === g) && hit(q, c.n, c.c, c.x))
          .map((c) => {
            const on = t.includes(c.k),
              p = pode(c);
            return (
              <article key={c.k} className={`${on ? 'on' : ''}${!p && !on ? ' nao' : ''}`}>
                <button
                  aria-pressed={on}
                  onClick={() =>
                    k === 'tre' && !on
                      ? open(<Treinar n={c.k} />)
                      : up(R.um, (z) => liga(z, k, c.k))
                  }
                >
                  <b>{c.n}</b>
                  {k === 'tre' && <em>{c.c}</em>}
                  <span>{c.x || c.c}</span>
                  {!p && !on && <small>Você ainda não tem o que ele pede</small>}
                </button>
                {c.m && (
                  <IB
                    n="lapis"
                    t={`Editar ${c.n}`}
                    s={18}
                    on={() => open(<Meu k={k} era={c.k} />)}
                  />
                )}
              </article>
            );
          })}
      </div>
    </Mod>
  );
}
const HK = { For: 'for', Des: 'des', Con: 'con', Sab: 'sab', Esp: 'esp' } as const;
const podeT = (s: S, r: string) => {
  const ns = [...r.matchAll(/(Força|Destreza|Constituição|Sabedoria|Espírito)(?: (\d+))?/g)],
    u = +(r.match(/(\d+)$/)?.[1] ?? 0);
  return !ns.length || ns.some((m) => val(s, HK[m[1].slice(0, 3) as 'For']) >= +(m[2] ?? u));
};
/** Os traços escolhidos, com o texto inteiro à mostra. */
export function Tracos({ k, cp }: { k: K; cp?: boolean }) {
  const { s, up, open } = useApp(),
    R = ROT[k],
    l = tem1(s, k);
  return (
    <div className="trc">
      {l.map((q) => {
        const c = acheC(s, k, q),
          nt = PEDE[q];
        return (
          <article key={q} className={`tc-${k}`}>
            <header>
              <Ic n={R.i} s={26} />
              <h3>{c?.n ?? q}</h3>
              {c?.m && (
                <IB n="lapis" t={`Editar ${q}`} s={17} on={() => open(<Meu k={k} era={q} />)} />
              )}
              <IB n="x" t={`Tirar ${c?.n ?? q}`} s={17} on={() => up(R.um, (z) => liga(z, k, q))} />
            </header>
            <p>{c?.x || c?.c || 'Escreva abaixo o que faz.'}</p>
            {(nt || !cp || s.nts[q]) && (
              <Tx
                aria-label={`Detalhe de ${c?.n ?? q}`}
                placeholder={nt ?? 'O seu detalhe, se quiser'}
                v={s.nts[q] ?? ''}
                on={(v) => up('campo nota ' + q, (z) => ({ ...z, nts: { ...z.nts, [q]: v } }))}
              />
            )}
          </article>
        );
      })}
      {!l.length && <p className="vaz">{R.vz}</p>}
    </div>
  );
}
export const PnT = ({ k, children }: { k: K; children?: ReactNode }) => {
  const { s, open } = useApp(),
    R = ROT[k],
    n = tem1(s, k).length;
  return (
    <Pn
      t={R.t}
      end={
        <>
          <button className="b s" onClick={() => open(<Esco k={k} />)}>
            {n ? 'Trocar ou somar' : 'Escolher'}
          </button>
          <button className="b s" onClick={() => open(<Meu k={k} />)}>
            Criar
          </button>
        </>
      }
    >
      <Tracos k={k} />
      {children}
    </Pn>
  );
};
/** Resumo para a folha principal: toca e lê. */
export function Jeito() {
  const { s, open, go } = useApp(),
    L = (k: K) =>
      tem1(s, k).map((q) => {
        const c = acheC(s, k, q);
        return (
          <button
            key={k + q}
            className={`jt j-${k}`}
            onClick={() =>
              open(
                <Mod t={c?.n ?? q} w={520}>
                  <div className="txt">
                    <p className="di">{ROT[k].t}</p>
                    <p className="lead">{c?.x || c?.c}</p>
                    {s.nts[q] && <p>{s.nts[q]}</p>}
                    {k === 'cod' && (
                      <button className="b" onClick={() => open(<Sessao />)}>
                        Cumpri ou quebrei
                      </button>
                    )}
                  </div>
                </Mod>,
              )
            }
          >
            <Ic n={ROT[k].i} s={20} />
            {c?.n ?? q}
          </button>
        );
      }),
    t = [...L('ind'), ...L('def'), ...L('cod')];
  return (
    <Pn
      t="Jeito de ser"
      end={
        <button className="b s" onClick={() => go('pessoa')}>
          Ver tudo
        </button>
      }
    >
      {t.length ? (
        <div className="jts">{t}</div>
      ) : (
        <p className="vaz">Individualidades, defeitos e código de honra ficam aqui.</p>
      )}
    </Pn>
  );
}
/* ---------- treinos ---------- */
function Treinar({ n }: { n: string }) {
  const { s, up, open, close } = useApp(),
    c = acheC(s, 'tre', n)!,
    q = custoT(s, n),
    ger = s.tre.filter((t) => custoT(s, t).g).length,
    [tu, setTu] = useState(q.tu);
  return (
    <Mod
      t={n}
      w={560}
      foot={
        <>
          <button
            className="b gr"
            onClick={() => {
              up('treino', (z) => liga(z, 'tre', n));
              open(<Esco k="tre" />);
            }}
          >
            Já sei
          </button>
          <button
            className="b p gr"
            onClick={() => {
              up('treino', (z) => ({ ...z, tnd: { n, d: 0, xp: 0, tu } }));
              close();
            }}
          >
            Começar a treinar
          </button>
        </>
      }
    >
      <div className="grid gap-3">
        <p className="lead">{c.x}</p>
        <p>{c.c}.</p>
        {!q.tu && (
          <Tg
            l="Treinar com tutor"
            x="Metade dos dias. O tutor pago cobra ฿ 30.000 por dia"
            v={tu}
            on={setTu}
          />
        )}
        {q.tu && <p className="ntc">Este só com tutor, que cobra perto de ฿ 30.000 por dia.</p>}
        {q.g && ger >= 5 && <p className="avs">Você já tem 5 gerais, que é o limite do livro.</p>}
        {s.tnd && (
          <p className="avs">Você está no meio de {s.tnd.n}. Começar este larga o outro.</p>
        )}
        <p className="di">
          Use Já sei para os treinos da criação. São 6 horas por dia, sem luta e sem trabalho.
        </p>
      </div>
    </Mod>
  );
}
/** O treino em andamento: dias e XP que faltam. */
export function Andamento({ cp }: { cp?: boolean }) {
  const { s, up, tela } = useApp(),
    t = s.tnd,
    [x, setX] = useState('');
  if (!t) return null;
  const q = custoT(s, t.n),
    dias = t.tu && !q.tu ? Math.ceil(q.d / 2) : q.d,
    fd = Math.max(0, dias - t.d),
    fx = Math.max(0, q.xp - t.xp),
    ok = !fd && !fx,
    B = (l: string, v: number, m: number) => (
      <div>
        <p className="lin">
          <span className="mr-auto">{l}</span>
          <b>
            {pt(v)} de {pt(m)}
          </b>
        </p>
        <div className="rcb">
          <i style={{ width: `${Math.min(100, (v / Math.max(1, m)) * 100)}%` }} />
        </div>
      </div>
    );
  return (
    <div className="tnd">
      <h3>{t.n}</h3>
      {!cp && <p>{acheC(s, 'tre', t.n)?.x}</p>}
      <p className="fal">
        {ok ? (
          'Pronto para concluir'
        ) : (
          <>
            Faltam{' '}
            {[fd && `${fd} ${fd > 1 ? 'dias' : 'dia'}`, fx && `${pt(fx)} XP`]
              .filter(Boolean)
              .join(' e ')}
          </>
        )}
      </p>
      {B('Dias', t.d, dias)}
      {B('XP', t.xp, q.xp)}
      <div className="lin">
        {[1, 5, 10].map((n) => (
          <button
            key={n}
            className="b s"
            onClick={() =>
              up('dias', (z) => ({ ...z, tnd: z.tnd && { ...z.tnd, d: z.tnd.d + n } }))
            }
          >
            +{n} {n > 1 ? 'dias' : 'dia'}
          </button>
        ))}
        <button
          className="b s"
          disabled={t.d < 1}
          onClick={() =>
            up('dias', (z) => ({ ...z, tnd: z.tnd && { ...z.tnd, d: Math.max(0, z.tnd.d - 1) } }))
          }
        >
          −1 dia
        </button>
        <form
          className="lin nw"
          onSubmit={(e) => {
            e.preventDefault();
            const v = num(x);
            if (v)
              up('xp do treino', (z) => ({ ...z, tnd: z.tnd && { ...z.tnd, xp: z.tnd.xp + v } }));
            setX('');
          }}
        >
          <Tx aria-label="XP para o treino" placeholder="XP para o treino" v={x} on={setX} />
          <button className="b s">Pôr</button>
        </form>
      </div>
      <div className="lin">
        <button
          className={`b s${ok ? ' p' : ''}`}
          onClick={() => {
            up('treino', (z) =>
              log(liga({ ...z, tnd: null }, 'tre', t.n), 'Terminou o treino', t.n, '', 'c'),
            );
            som('cl');
            tela({ t: t.n, x: 'Treinamento completo', c: 'ouro', i: 'weight-lifting-up' });
          }}
        >
          {ok ? 'Concluir' : 'Concluir mesmo assim'}
        </button>
        {!q.tu && (
          <Tg
            l="Com tutor"
            x="Metade dos dias"
            v={t.tu}
            on={(tu) => up('tutor', (z) => ({ ...z, tnd: z.tnd && { ...z.tnd, tu } }))}
          />
        )}
        {!cp && (
          <button className="lk" onClick={() => up('treino', (z) => ({ ...z, tnd: null }))}>
            Largar
          </button>
        )}
      </div>
    </div>
  );
}
export function Treinos() {
  const { s, open } = useApp(),
    ger = s.tre.filter((n) => custoT(s, n).g).length;
  return (
    <Pn
      t="Treinamentos"
      end={
        <>
          <span className="chp">{ger} de 5 gerais</span>
          <button className="b s" onClick={() => open(<Esco k="tre" />)}>
            Ver todos
          </button>
          <button className="b s" onClick={() => open(<Meu k="tre" />)}>
            Criar
          </button>
        </>
      }
    >
      <Andamento />
      {!s.tnd && (
        <p className="di mb-3">
          Nenhum treino em andamento. Abra Ver todos, toque em um e comece: aqui aparecem os dias e
          o XP que faltam.
        </p>
      )}
      <Tracos k="tre" cp />
    </Pn>
  );
}
/** Na folha principal. */
export const PnTre = () => {
  const { s, go, open } = useApp();
  return (
    <Pn
      t="Treino"
      end={
        <button
          className="b s"
          onClick={() => (s.tnd || s.tre.length ? go('pessoa') : open(<Esco k="tre" />))}
        >
          {s.tnd || s.tre.length ? 'Ver tudo' : 'Escolher'}
        </button>
      }
    >
      {s.tnd ? <Andamento cp /> : <p className="vaz">Nenhum treino em andamento.</p>}
      {s.tre.length > 0 && (
        <div className="jts">
          {s.tre.map((n) => (
            <button
              key={n}
              className="jt"
              onClick={() =>
                open(
                  <Mod t={n} w={520}>
                    <div className="txt">
                      <p className="lead">{acheC(s, 'tre', n)?.x}</p>
                    </div>
                  </Mod>,
                )
              }
            >
              {n}
            </button>
          ))}
        </div>
      )}
    </Pn>
  );
};
/* ---------- ofícios ---------- */
export function TabOf({ k, i = -1 }: { k: string; i?: number }) {
  const P = PRO2[k],
    n = NVP.length;
  if (!P) return null;
  return (
    <div className="grid gap-4">
      <div>
        <p className="lab">O que sabe fazer</p>
        {P.con.map(([a, x, u]) => (
          <p key={a} className="tl">
            <b>{a}.</b> {x}
            {u && <small className="di"> Só na profissão principal.</small>}
          </p>
        ))}
      </div>
      <div>
        <p className="lab">A cada grau</p>
        {P.ev.map((x, g) => (
          <p key={g} className={`tl${i >= 0 && Math.min(4, Math.floor(i / 3)) === g ? ' ag' : ''}`}>
            <b>{['Amador', 'Profissional', 'Especialista', 'Mestre', 'Grão-Mestre'][g]}.</b> {x}
          </p>
        ))}
      </div>
      {P.cols.length > 0 && (
        <div className="tbs">
          <table>
            <thead>
              <tr>
                <th>Nível</th>
                <th>Grau</th>
                {P.cols.map((c) => (
                  <th key={c[0]}>{c[0]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: n }, (_, j) => (
                <tr key={j} className={i === j ? 'on' : ''}>
                  <th>{NVP[j]}</th>
                  <td>{nomeG(j)}</td>
                  {P.cols.map((c) => (
                    <td key={c[0]}>{c[1][j]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {P.fer && (
        <p>
          <b>Ferramentas.</b> {P.fer}.
        </p>
      )}
    </div>
  );
}
function Of({ k, aux }: { k: string; aux?: number }) {
  const { s, up, open } = useApp(),
    p = prf(k)!,
    a = aux !== undefined,
    g = a ? s.auxs[aux].g : stepP(s.nv),
    b = a ? oficioA(s, g) : oficio(s),
    [ab, setAb] = useState(false);
  return (
    <article className="ofc">
      <header>
        <Ic n={p.i} s={44} />
        <div>
          <small>{a ? 'Auxiliar' : 'Principal'}</small>
          <h3>{a ? p.n : nmP(s)}</h3>
          <p>{k === 'nenhuma' ? 'Sem graus' : nomeG(g)}</p>
        </div>
        {a && (
          <IB
            n="x"
            t={`Tirar ${p.n}`}
            s={18}
            on={() => up('auxiliar', (z) => ({ ...z, auxs: z.auxs.filter((_, j) => j !== aux) }))}
          />
        )}
      </header>
      <p>{(!a && s.px.p?.x) || p.x}</p>
      {!a &&
        s.px.p?.t.map(([n, x]) => (
          <p key={n} className="tl">
            <b>{n}.</b> {x}
          </p>
        ))}
      {k === 'nenhuma' ? (
        SEMP.map(([n, x]) => (
          <p key={n} className="tl">
            <b>{n}.</b> {x}
          </p>
        ))
      ) : (
        <>
          <ul className="prs of">
            {p.es.map(([n, x]) => (
              <li key={n} className={g >= 3 ? 'on' : ''}>
                <button
                  className="prb"
                  onClick={() => open(<Teste t={n} n={`Sabedoria. ${x}`} b={b} />)}
                >
                  <span>
                    {n}
                    <small>{x}</small>
                  </span>
                  <b>{sn(b)}</b>
                </button>
              </li>
            ))}
          </ul>
          {a && (
            <div className="lin mt-3">
              <button
                className="b s"
                disabled={g <= 0}
                onClick={() =>
                  up('ofício', (z) => ({
                    ...z,
                    auxs: z.auxs.map((q, j) => (j === aux ? { ...q, g: q.g - 1 } : q)),
                  }))
                }
              >
                Descer
              </button>
              <button
                className="b s p"
                disabled={g >= 8}
                onClick={() =>
                  up('ofício', (z) =>
                    log(
                      { ...z, auxs: z.auxs.map((q, j) => (j === aux ? { ...q, g: q.g + 1 } : q)) },
                      'Ofício',
                      `${p.n}: ${nomeG(g + 1)}`,
                      '',
                      'c',
                    ),
                  )
                }
              >
                {g >= 8 ? 'No topo do auxiliar' : `Subir para ${nomeG(g + 1)}`}
              </button>
            </div>
          )}
          <button className="lk" aria-expanded={ab} onClick={() => setAb(!ab)}>
            {ab ? 'Fechar a tabela' : 'Tudo o que este ofício faz'}
          </button>
          {ab && <TabOf k={k} i={g} />}
        </>
      )}
    </article>
  );
}
export function Oficios() {
  const { s, up, open } = useApp(),
    mx = auxMax(s),
    [n, setN] = useState('');
  return (
    <Pn
      t="Profissões"
      end={
        <button className="b s" onClick={() => open(<Propria k="p" />)}>
          Criar a minha
        </button>
      }
    >
      <div className="g2 ofs">
        {s.pf ? (
          <Of k={s.pf} />
        ) : (
          <article className="ofc">
            <h3>Principal</h3>
            <select
              aria-label="Profissão principal"
              value=""
              onChange={(e) => up('ofício', (z) => ({ ...z, pf: e.target.value }))}
            >
              <option value="">Escolha</option>
              {PROFS.map((p) => (
                <option key={p.k} value={p.k}>
                  {p.n}
                </option>
              ))}
            </select>
          </article>
        )}
        {s.auxs.map((a, i) => (
          <Of key={a.k} k={a.k} aux={i} />
        ))}
        {s.auxs.length < Math.max(1, mx) && (
          <article className="ofc nv">
            <h3>Profissão auxiliar</h3>
            {mx ? (
              <p>
                A segunda profissão. Começa em Amador Novato e vai até Especialista Veterano, no seu
                ritmo.
              </p>
            ) : (
              <p>O defeito Ignorante não deixa. Tire o defeito, ou combine com o mestre.</p>
            )}
            <div className="lin nw">
              <select
                aria-label="Profissão auxiliar"
                value={n}
                onChange={(e) => setN(e.target.value)}
              >
                <option value="">Escolha</option>
                {PROFS.filter(
                  (p) => !['nenhuma', 'arqueologo', s.pf, ...s.auxs.map((a) => a.k)].includes(p.k),
                ).map((p) => (
                  <option key={p.k} value={p.k}>
                    {p.n}
                  </option>
                ))}
              </select>
              <button
                className="b p"
                disabled={!n}
                onClick={() => {
                  up('auxiliar', (z) => ({ ...z, auxs: [...z.auxs, { k: n, g: 0 }] }));
                  setN('');
                }}
              >
                Aprender
              </button>
            </div>
          </article>
        )}
      </div>
      <details className="dts mt-4">
        <summary>Quanto custa aprender um ofício</summary>
        <div className="tbs mt-2">
          <table>
            <thead>
              <tr>
                <th>Grau</th>
                <th>Com livro</th>
                <th>Com tutor</th>
                <th>Livro</th>
              </tr>
            </thead>
            <tbody>
              {TEMPO.map((t) => (
                <tr key={t[0]}>
                  <th>{t[0]}</th>
                  <td>{t[1]}</td>
                  <td>{t[2]}</td>
                  <td>฿ {pt(t[3])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Pn>
  );
}
/* ---------- raça, estilo e ofício próprios ---------- */
export function Propria({ k }: { k: 'r' | 'e' | 'p' }) {
  const { s, up, close } = useApp(),
    base = k === 'r' ? s.rc : k === 'e' ? s.est : s.pf,
    bs = k === 'r' ? raca(base) : k === 'e' ? est(base) : prf(base),
    [p, setP] = useState<Px>(() => s.px[k] ?? { n: '', x: '', t: [['', '']], so: false }),
    m = (o: Partial<Px>) => setP((x) => ({ ...x, ...o })),
    Q = { r: 'raça', e: 'estilo', p: 'profissão' }[k],
    bn = bs?.n ?? { r: 'Humano', e: 'Lutador', p: 'Combatente' }[k];
  const vai = () => {
    up('próprio', (z) => {
      const y = {
        ...z,
        ...(k === 'r' && !z.rc
          ? { rc: 'humano' }
          : k === 'e' && !z.est
            ? { est: 'lutador' }
            : k === 'p' && !z.pf
              ? { pf: 'combatente' }
              : {}),
        px: { ...z.px, [k]: { ...p, n: p.n.trim(), t: p.t.filter((q) => q[0] || q[1]) } },
      };
      return segue(z, y);
    });
    close();
  };
  return (
    <Mod
      t={`${k === 'e' ? 'Meu' : 'Minha'} ${Q}`}
      w={680}
      foot={
        <>
          {s.px[k] && (
            <button
              className="b per"
              onClick={() => {
                up('próprio', (z) => {
                  const q = { ...z.px };
                  delete q[k];
                  return segue(z, { ...z, px: q });
                });
                close();
              }}
            >
              Voltar para a do livro
            </button>
          )}
          <button className="b p gr" onClick={vai}>
            Guardar
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <p>
          Parte de {bn}: as contas e {k === 'e' ? 'as técnicas' : 'os números'} vêm dela, e você
          muda o que quiser por cima. Para outra base, escolha outra antes.
        </p>
        <Fd l="Nome">
          <Tx v={p.n} placeholder={bn} on={(n) => m({ n })} />
        </Fd>
        <Fd l="Como é">
          <Tx area rows={2} v={p.x} on={(x) => m({ x })} />
        </Fd>
        {k === 'r' && (
          <div className="lin ali">
            <Ps
              l="Vida base"
              v={p.pv ?? raca(s.rc)?.pv ?? 10}
              a={0}
              b={60}
              on={(pv) => m({ pv })}
            />
            <Ps
              l="Deslocamento, metros"
              v={p.ds ?? raca(s.rc)?.ds ?? 9}
              a={0}
              b={40}
              on={(ds) => m({ ds })}
            />
          </div>
        )}
        {k === 'e' && (
          <>
            <div>
              <p className="lab">Dado de vida</p>
              <div className="lin">
                {[6, 8, 10, 12].map((d) => (
                  <button
                    key={d}
                    className={`b s${(p.dv ?? est(s.est)?.dv ?? 12) === d ? ' sel' : ''}`}
                    onClick={() => m({ dv: d })}
                  >
                    d{d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="lab">Resistências treinadas</p>
              <div className="lin">
                {ABS.map((a) => {
                  const r = p.res ?? est(s.est)?.res ?? [];
                  return (
                    <button
                      key={a.k}
                      className={`b s${r.includes(a.k) ? ' sel' : ''}`}
                      onClick={() =>
                        m({ res: r.includes(a.k) ? r.filter((q) => q !== a.k) : [...r, a.k as Ab] })
                      }
                    >
                      {a.n}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
        <div className="grid gap-3">
          <p className="lab">Características suas</p>
          {p.t.map(([n, x], i) => (
            <div key={i} className="cre">
              <Fd l="Nome">
                <Tx v={n} on={(v) => m({ t: p.t.map((q, j) => (j === i ? [v, q[1]] : q)) })} />
              </Fd>
              <IB n="x" t="Apagar" s={16} on={() => m({ t: p.t.filter((_, j) => j !== i) })} />
              <Tx
                area
                rows={2}
                aria-label="O que faz"
                placeholder="O que faz"
                v={x}
                on={(v) => m({ t: p.t.map((q, j) => (j === i ? [q[0], v] : q)) })}
              />
            </div>
          ))}
          <button className="b s jsf" onClick={() => m({ t: [...p.t, ['', '']] })}>
            Mais uma
          </button>
        </div>
        {k !== 'p' && (
          <Tg
            l="Esconder as características da base"
            x="Só mostra as suas. As contas da base continuam valendo"
            v={p.so}
            on={(so) => m({ so })}
          />
        )}
      </div>
    </Mod>
  );
}
/* ---------- fim de sessão ---------- */
const fx = (t: string) => {
  const [a, b] = t.split(' a ').map(num);
  return [a, b] as const;
};
export function Sessao() {
  const { s, up, close, open, tela } = useApp(),
    [n, setN] = useState(''),
    [base, setBase] = useState(''),
    [ini, setIni] = useState<{ nd: string; q: number }[]>([]),
    [gr, setGr] = useState(4),
    [cd, setCd] = useState<{ t: string; v: number; r: boolean; a: number; b: number }[]>([]),
    [tr, setTr] = useState(0),
    nd = XPND,
    c = acheC(s, 'cod', s.cod);
  const xi = Math.floor(
      ini.reduce((a, i) => a + (nd.find((x) => x[0] === i.nd)?.[1] ?? 0) * i.q, 0) /
        Math.max(1, gr),
    ),
    xc = cd.reduce((a, x) => a + (x.r ? x.v : -x.v), 0),
    tot = (num(base) || 0) + xi + xc,
    tn = s.tnd ? Math.min(Math.max(0, tot), tr) : 0,
    nx = Math.max(0, s.xp + tot - tn),
    sobe = nvXp(nx) > s.nv;
  const fim = () => {
    const l: [string, number][] = [
      ...(num(base) ? [['Sessão', num(base)] as [string, number]] : []),
      ...(xi ? [['Inimigos', xi] as [string, number]] : []),
      ...cd.map((x) => [`Código: ${x.t}`, x.r ? x.v : -x.v] as [string, number]),
      ...(tn ? [['Foi para o treino', -tn] as [string, number]] : []),
    ];
    up('sessão', (z) =>
      log(
        {
          ...z,
          xp: nx,
          tnd: z.tnd && { ...z.tnd, xp: z.tnd.xp + tn },
          ses: [
            { id: uid(), h: Date.now(), n: n.trim() || `Sessão ${z.ses.length + 1}`, l },
            ...z.ses,
          ],
        },
        'Fim de sessão',
        n,
        `${tot >= 0 ? '+' : '−'}${pt(Math.abs(tot))}`,
        tot >= 0 ? 's' : 'f',
      ),
    );
    som('cl');
    if (sobe) open(<Subir />);
    else {
      close();
      tela({
        t: `${tot >= 0 ? '+' : '−'}${pt(Math.abs(tot))} XP`,
        x: n || 'Até a próxima sessão',
        c: 'ouro',
        i: 'laurels',
      });
    }
  };
  return (
    <Mod
      t="Fim de sessão"
      w={820}
      foot={
        <>
          <b className="ttx">
            {tot >= 0 ? '+' : '−'}
            {pt(Math.abs(tot))} XP
          </b>
          <button className="b p gr" onClick={fim}>
            {sobe ? 'Receber e subir de nível' : 'Receber'}
          </button>
        </>
      }
    >
      <div className="grid gap-6">
        <div className="g2">
          <Fd l="Nome da sessão">
            <Tx v={n} placeholder={`Sessão ${s.ses.length + 1}`} on={setN} />
          </Fd>
          <Fd l="XP que o mestre deu">
            <Tx v={base} placeholder="0" on={setBase} />
          </Fd>
        </div>
        <section>
          <h3 className="sth">Inimigos vencidos</h3>
          <p className="mb-2">Se o mestre já somou, pule. O total é dividido entre quem lutou.</p>
          <div className="lin mb-2">
            {['1/8', '1/4', '1/2', '1', '2', '3', '4', '5', '6', '8', '10'].map((q) => (
              <button
                key={q}
                className="b s"
                onClick={() =>
                  setIni((l) =>
                    l.some((i) => i.nd === q)
                      ? l.map((i) => (i.nd === q ? { ...i, q: i.q + 1 } : i))
                      : [...l, { nd: q, q: 1 }],
                  )
                }
              >
                ND {q}
              </button>
            ))}
            <select
              aria-label="Outro ND"
              className="nds"
              value=""
              onChange={(e) =>
                e.target.value &&
                setIni((l) => [
                  ...l.filter((i) => i.nd !== e.target.value),
                  { nd: e.target.value, q: 1 },
                ])
              }
            >
              <option value="">Outro</option>
              {nd.map((x) => (
                <option key={x[0]}>{x[0]}</option>
              ))}
            </select>
          </div>
          {ini.length > 0 && (
            <div className="lin ali">
              {ini.map((i) => (
                <Ps
                  key={i.nd}
                  l={`ND ${i.nd}, ${pt(nd.find((x) => x[0] === i.nd)?.[1] ?? 0)} XP`}
                  v={i.q}
                  a={0}
                  b={99}
                  on={(q) =>
                    setIni((l) =>
                      l.map((z) => (z.nd === i.nd ? { ...z, q } : z)).filter((z) => z.q > 0),
                    )
                  }
                />
              ))}
              <Ps l="Dividido por" v={gr} a={1} b={20} on={setGr} />
            </div>
          )}
        </section>
        <section>
          <h3 className="sth">Código de honra{c && `: ${c.n}`}</h3>
          <p className="mb-3">
            {c
              ? c.x
              : 'Você não tem um código. Se o mestre quiser usar mesmo assim, as faixas são estas.'}
          </p>
          <div className="g2">
            {(
              [
                ['Respeitei', CODXP.r, true],
                ['Quebrei', CODXP.q, false],
              ] as const
            ).map(([t, l, r]) => (
              <div key={t} className={r ? 'cdr' : 'cdq'}>
                <p className="lab">{t}</p>
                {l.map(([x, f]) => {
                  const [a, b] = fx(f),
                    i = cd.findIndex((z) => z.t === x && z.r === r),
                    z = cd[i];
                  return (
                    <div key={x} className={`cdl${z ? ' on' : ''}`}>
                      <button
                        aria-pressed={!!z}
                        onClick={() =>
                          setCd((y) =>
                            z
                              ? y.filter((_, j) => j !== i)
                              : [...y, { t: x, v: Math.round((a + b) / 200) * 100, r, a, b }],
                          )
                        }
                      >
                        <span>{x}</span>
                        <b>
                          {r ? '+' : '−'}
                          {z ? pt(z.v) : f}
                        </b>
                      </button>
                      {z && (
                        <input
                          type="range"
                          aria-label={`XP de ${x}`}
                          min={a}
                          max={b}
                          step={50}
                          value={z.v}
                          onChange={(e) =>
                            setCd((y) =>
                              y.map((w, j) => (j === i ? { ...w, v: +e.target.value } : w)),
                            )
                          }
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </section>
        {s.tnd && tot > 0 && (
          <section>
            <h3 className="sth">Quanto vai para {s.tnd.n}</h3>
            <p>
              {pt(Math.min(tr, tot))} de {pt(tot)} XP
            </p>
            <input
              type="range"
              aria-label="XP para o treino"
              min={0}
              max={tot}
              step={50}
              value={Math.min(tr, tot)}
              onChange={(e) => setTr(+e.target.value)}
            />
          </section>
        )}
        <details className="dts">
          <summary>Tabela de avanço</summary>
          <TabXp />
        </details>
        {s.ses.length > 0 && (
          <details className="dts">
            <summary>Sessões passadas: {s.ses.length}</summary>
            <Hist />
          </details>
        )}
      </div>
    </Mod>
  );
}
export const TabXp = () => {
  const { s } = useApp();
  return (
    <div className="tbs mt-2">
      <table>
        <thead>
          <tr>
            <th>Nível</th>
            <th>XP</th>
            <th>Proficiência</th>
          </tr>
        </thead>
        <tbody>
          {XPS.map((x, i) => (
            <tr key={i} className={s.nv === i + 1 ? 'on' : ''}>
              <th>{i + 1}</th>
              <td>{pt(x)}</td>
              <td>+{Math.ceil((i + 1) / 4) + 1}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
const Hist = () => {
  const { s, up } = useApp();
  return (
    <ul className="hst mt-2">
      {s.ses.map((x) => (
        <li key={x.id}>
          <time>{new Date(x.h).toLocaleDateString('pt-BR')}</time>
          <span>
            <b>{x.n}</b>
            <small>
              {x.l.map(([a, b]) => `${a} ${b >= 0 ? '+' : '−'}${pt(Math.abs(b))}`).join('. ')}
            </small>
          </span>
          <em>{pt(x.l.reduce((a, b) => a + b[1], 0))}</em>
          <IB
            n="x"
            t={`Apagar ${x.n}`}
            s={16}
            on={() => up('sessão', (z) => ({ ...z, ses: z.ses.filter((q) => q.id !== x.id) }))}
          />
        </li>
      ))}
    </ul>
  );
};
/* ---------- a aba ---------- */
export const Sonho = () => {
  const { s, up } = useApp();
  return (
    <Pn
      t="O sonho"
      end={
        <button className="b s" onClick={() => up('sonho', (z) => ({ ...z, son: sonhoA() }))}>
          Sortear
        </button>
      }
    >
      <Tx
        className="grd"
        area
        rows={2}
        aria-label="Sonho"
        placeholder="Aquilo que você grita no topo do mastro"
        v={s.son}
        on={(v) => up('campo son', (x) => ({ ...x, son: v }))}
      />
    </Pn>
  );
};
export function Pessoa() {
  const { s, up, open } = useApp(),
    d = s.ind.length - s.def.length,
    t = tR(s);
  return (
    <>
      <div className="g2">
        <Sonho />
        <PnT k="cam" />
      </div>
      {d !== 0 && (
        <p className="avs">
          O livro pede a mesma quantidade dos dois: {s.ind.length} de individualidade e{' '}
          {s.def.length} de defeito.
        </p>
      )}
      <div className="g2">
        <PnT k="ind" />
        <PnT k="def" />
      </div>
      <div className="g2">
        <PnT k="cod">
          <button className="b mt-3" onClick={() => open(<Sessao />)}>
            Cumpri ou quebrei: contar o XP
          </button>
        </PnT>
        {s.lado === 'm' ? (
          <PnT k="jus" />
        ) : (
          <Pn
            t="Sessões"
            end={
              <button className="b s p" onClick={() => open(<Sessao />)}>
                Fim de sessão
              </button>
            }
          >
            {s.ses.length ? (
              <Hist />
            ) : (
              <p className="vaz">
                No fim de cada sessão, some aqui o XP do mestre, dos inimigos e do código.
              </p>
            )}
          </Pn>
        )}
      </div>
      <Oficios />
      <Treinos />
      <div className="g2">
        <Pn
          t={nmR(s) || 'Raça'}
          end={
            <button className="b s" onClick={() => open(<Propria k="r" />)}>
              Criar a minha raça
            </button>
          }
        >
          {s.px.r?.x && <p className="lead">{s.px.r.x}</p>}
          {t.t.map(([n, x]) => (
            <p key={n} className="tl">
              <b>{n}.</b> {x}
            </p>
          ))}
          {t.r.map(([n, x]) => (
            <p key={n} className="tl">
              <b className="de">{n}.</b> {x}
            </p>
          ))}
          {!s.rc && <p className="vaz">Escolha em Montar.</p>}
        </Pn>
        <Pn t="Aparência e passado">
          <Tx
            area
            rows={6}
            aria-label="Aparência e passado"
            placeholder="Cicatrizes, roupa, risada e de quem você fugiu"
            v={s.desc}
            on={(v) => up('campo desc', (x) => ({ ...x, desc: v }))}
          />
        </Pn>
      </div>
    </>
  );
}
export { AJR, CULT, nmE, md, ix, prof };
