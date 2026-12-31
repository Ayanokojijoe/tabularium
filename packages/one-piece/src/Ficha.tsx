/* A folha principal: cartaz ou folha de serviço, leme das habilidades, vida, perícias e ataques. */
import { useState } from 'react';
import { ABS, ARMAS, COND, GRAUS, PERS, XPS, type Ab } from './dados';
import {
  arma,
  atkA,
  bl,
  crP,
  crT,
  dadoA,
  danA,
  desl,
  est,
  extraD,
  grau,
  inic,
  ix,
  log,
  md,
  mt,
  nAtq,
  nmE,
  nmP,
  nmR,
  nomeG,
  nvXp,
  oficio,
  oficioA,
  peM,
  per,
  prf,
  prof,
  puM,
  pvM,
  raca,
  res,
  resT,
  segue,
  sn,
  stepP,
  tR,
  val,
  patente,
  type Arm,
  type S,
} from './calc';
import { Divisa } from './arte';
import { Band, Simb } from './simb';
import { Fd, IB, Ic, Info, Ln, Mod, Pn, Ps, Tag, Tg, Tx, useApp } from './ui';
import { Ataque, Descanso, Energia, Exaustao, Rolar, Teste, Vida, Xp, novaArm } from './Jogo';
import { BlocoRaca } from './Blocos';
import { Jeito, PnTre, Sessao, TabOf } from './Pessoa';
import { Hbs, Topo, modelo } from './modelos';
import { askConfirm } from './askDialog';
import { photo, pick } from './arq';
export const Foto = ({ s, i = 90 }: { s: S; i?: number }) =>
  s.img ? (
    <img src={s.img} alt="" />
  ) : (
    <span className="sft">
      <Ic n={est(s.est)?.i ?? 'pirate-captain'} s={i} />
    </span>
  );
/** Cartaz de procurado ou folha de serviço. */
export function Cartaz() {
  const { s, up, toast, go } = useApp(),
    m = s.lado === 'm',
    foto = async () => {
      const f = await pick('image/*');
      if (!f) return;
      try {
        const img = await photo(f);
        up('foto', (x) => ({ ...x, img }));
      } catch (e) {
        toast((e as Error).message);
      }
    };
  return (
    <section
      className={`ctz ${m ? 'srv' : 'wnt'}`}
      style={{ '--nc': Math.max(7, s.nome.length) } as React.CSSProperties}
    >
      {m ? (
        <header>
          <Simb k="m" l="Marinha" h={92}>
            <b>Marinha</b>
          </Simb>
          <span>Folha de serviço</span>
        </header>
      ) : (
        <header>
          <b>Procurado</b>
        </header>
      )}
      <button className="cfo" onClick={foto} aria-label="Trocar a foto">
        <Foto s={s} />
        <i>
          <Ln n="foto" s={20} />
        </i>
      </button>
      {!m && <p className="vom">Vivo ou morto</p>}
      <Tx
        className="cnm"
        aria-label="Nome"
        placeholder="Nome"
        v={s.nome}
        on={(v) => up('campo nome', (x) => ({ ...x, nome: v }))}
      />
      <Tx
        className="cep"
        aria-label="Epíteto"
        placeholder="Epíteto"
        v={s.epi}
        on={(v) => up('campo epi', (x) => ({ ...x, epi: v }))}
      />
      {m ? (
        <button className="cpt2" onClick={() => go('bando')}>
          <Divisa p={Math.min(17, s.pat)} s={64} />
          <span>
            <b>{patente(s).n}</b>
            <small>{s.uni || 'Sem unidade'}</small>
          </span>
        </button>
      ) : (
        <button className="crc" onClick={() => go('bando')}>
          {bl(s.rec)}
        </button>
      )}
      {!m && (
        <button className="cbn" onClick={() => go('bando')}>
          <Band j={s.jr} s={54} />
          <span>
            {s.band || 'Sem bando'}
            <small>{s.fun}</small>
          </span>
        </button>
      )}
    </section>
  );
}
/** O leme: cada punho é uma habilidade. */
function Leme({ m }: { m: string }) {
  const { s, open } = useApp(),
    P = ABS.map((_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return [Math.cos(a), Math.sin(a)];
    });
  if (m) return <Hbs m={m} s={s} ab={(k) => open(<Hab k={k} />)} nv={() => open(<Xp />)} />;
  return (
    <div className="lem">
      <svg viewBox="0 0 500 500" aria-hidden="true">
        <g stroke="var(--ln)" strokeWidth="5" strokeLinejoin="round">
          {P.map((_, i) => (
            <g key={i} transform={`rotate(${(i * 360) / 5} 250 250)`}>
              <path d="M238 250V120H262V250z" fill="var(--md)" />
              <path d="M241 122Q226 100 236 84H264Q274 100 259 122z" fill="var(--g)" />
            </g>
          ))}
          {P.map((_, i) => (
            <g key={'m' + i} transform={`rotate(${(i * 360) / 5 + 36} 250 250)`}>
              <path d="M241 250V34Q228 24 238 6Q250 -4 262 6Q272 24 259 34V250z" fill="var(--md)" />
            </g>
          ))}
          <circle cx="250" cy="250" r="146" fill="none" stroke="var(--ln)" strokeWidth="42" />
          <circle cx="250" cy="250" r="146" fill="none" stroke="var(--md)" strokeWidth="32" />
          <circle
            cx="250"
            cy="250"
            r="146"
            fill="none"
            stroke="var(--g)"
            strokeWidth="5"
            strokeDasharray="2 28.600"
            strokeLinecap="round"
          />
          <circle cx="250" cy="250" r="78" fill="var(--g)" />
          <circle cx="250" cy="250" r="64" fill="var(--pb)" />
        </g>
      </svg>
      <button className="lnv" onClick={() => open(<Xp />)} aria-label={`Nível ${s.nv}`}>
        <small>Nível</small>
        <b>{s.nv}</b>
      </button>
      {ABS.map((a, i) => (
        <button
          key={a.k}
          className="lab5"
          style={{ left: `${50 + P[i][0] * 37.5}%`, top: `${50 + P[i][1] * 37.5}%` }}
          onClick={() => open(<Hab k={a.k} />)}
          aria-label={`${a.n} ${sn(md(s, a.k))}`}
        >
          <small>{a.n}</small>
          <b>{sn(md(s, a.k))}</b>
          <i>{val(s, a.k)}</i>
        </button>
      ))}
    </div>
  );
}
function Hab({ k }: { k: Ab }) {
  const { s, up, open } = useApp(),
    a = ABS[ix(k)],
    i = ix(k),
    fx = !!est(s.est)?.res.includes(k);
  return (
    <Mod
      t={a.n}
      w={560}
      foot={
        <>
          <button
            className="b gr"
            onClick={() =>
              open(<Teste t={`Resistência de ${a.n}`} n="resistência" b={res(s, k)} res />)
            }
          >
            Resistência {sn(res(s, k))}
          </button>
          <button className="b p gr" onClick={() => open(<Teste t={a.n} n={a.n} b={md(s, k)} />)}>
            Teste {sn(md(s, k))}
          </button>
        </>
      }
    >
      <div className="grid gap-5">
        <p>{a.x}.</p>
        <div className="lin ali">
          <Ps
            l="Valor base"
            v={s.bs[i]}
            a={1}
            b={30}
            on={(v) =>
              up('campo hab', (x) => segue(x, { ...x, bs: x.bs.map((b, j) => (j === i ? v : b)) }))
            }
          />
          <Ps
            l="Raça"
            v={s.aj[i]}
            a={-5}
            b={5}
            on={(v) =>
              up('campo hab', (x) => segue(x, { ...x, aj: x.aj.map((b, j) => (j === i ? v : b)) }))
            }
          />
          <Ps
            l="Níveis e outros"
            v={s.bn[i]}
            a={-10}
            b={20}
            on={(v) =>
              up('campo hab', (x) => segue(x, { ...x, bn: x.bn.map((b, j) => (j === i ? v : b)) }))
            }
          />
        </div>
        <p className="pvv">
          <b>{val(s, k)}</b> vira {sn(md(s, k))}
        </p>
        <Tg
          l="Resistência treinada"
          x={fx ? 'Vem do seu estilo de combate' : undefined}
          v={resT(s, k)}
          d={fx}
          on={(v) =>
            up('resistência', (x) => ({ ...x, rs: v ? [...x.rs, k] : x.rs.filter((q) => q !== k) }))
          }
        />
      </div>
    </Mod>
  );
}
const Tq = ({
  n,
  sg,
  v,
  m,
  c,
  i,
  on,
  t = 0,
}: {
  n: string;
  sg: string;
  v: number;
  m: number;
  c: string;
  i: string;
  on: () => void;
  t?: number;
}) => {
  const p = m ? Math.max(0, Math.min(1, v / m)) : 0;
  return (
    <button
      className={`tq ${c}${p <= 0.25 ? ' bx' : ''}`}
      onClick={on}
      aria-label={`${n}: ${v} de ${m}${t ? `, mais ${t} temporários` : ''}`}
    >
      <span className="tqa" style={{ '--q': `${p * 100}%` } as React.CSSProperties}>
        <svg viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 12Q15 0 30 12T60 12T90 12T120 12T150 12T180 12T210 12T240 12V20H0z" />
        </svg>
      </span>
      <span className="tqn">
        <Ic n={i} s={20} />
        {sg}
      </span>
      <b>{v}</b>
      <small>de {m}</small>
      {t > 0 ? <em>+{t} temp.</em> : <span>{n}</span>}
    </button>
  );
};
/** A rota: vinte ilhas, uma por nível. */
const ILH = Array.from({ length: 20 }, (_, i) => [34 + i * 59.5, 52 + Math.sin(i * 1.15) * 24]);
export function Rota() {
  const { s, open } = useApp(),
    a = XPS[s.nv - 1],
    b = XPS[s.nv] ?? a,
    p = b > a ? Math.max(0, Math.min(1, (s.xp - a) / (b - a))) : 0,
    A = ILH[s.nv - 1],
    B = ILH[Math.min(19, s.nv)],
    x = A[0] + (B[0] - A[0]) * p,
    y = A[1] + (B[1] - A[1]) * p,
    pode = nvXp(s.xp) > s.nv;
  return (
    <button
      className={`rta${pode ? ' sb' : ''}`}
      onClick={() => open(<Xp />)}
      aria-label={`Nível ${s.nv}, ${s.xp} de experiência`}
    >
      <svg viewBox="0 0 1200 104" aria-hidden="true">
        <path
          d={'M' + ILH.map((q) => q.join(' ')).join('L')}
          fill="none"
          stroke="var(--pd)"
          strokeWidth="4"
          strokeDasharray="3 11"
          strokeLinecap="round"
        />
        <path
          d={'M' + [...ILH.slice(0, s.nv), [x, y]].map((q) => q.join(' ')).join('L')}
          fill="none"
          stroke="var(--f)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {ILH.map(([u, v], i) => {
          const on = i < s.nv,
            gd = [3, 7, 10, 13, 17, 20].includes(i + 1);
          return (
            <g key={i}>
              <path
                d={`M${u - 18} ${v + 7}Q${u - 14} ${v - 9} ${u - 3} ${v - 10}Q${u + 4} ${v - 17} ${u + 9} ${v - 7}Q${u + 17} ${v - 4} ${u + 18} ${v + 7}z`}
                fill={on ? (gd ? 'var(--g)' : '#5aa86a') : 'var(--p3)'}
                stroke="var(--ln)"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <text x={u} y={v + 26} textAnchor="middle">
                {i + 1}
              </text>
            </g>
          );
        })}
        <g
          transform={`translate(${x} ${y - 20})`}
          stroke="var(--ln)"
          strokeWidth="2.600"
          strokeLinejoin="round"
        >
          <path d="M0 6V-24" />
          <path d="M2 -22Q18 -14 2 0z" fill="var(--pb)" />
          <path d="M-2 -18Q-13 -12 -2 0z" fill="var(--f)" />
          <path d="M-16 4H17Q12 16 0 16T-16 4z" fill="#a8683a" />
        </g>
      </svg>
      <span>
        {pode
          ? `Pronto para o nível ${s.nv + 1}`
          : s.nv < 20
            ? `${s.xp.toLocaleString('pt-BR')} de ${b.toLocaleString('pt-BR')} XP`
            : 'O fim da rota'}
      </span>
    </button>
  );
}
function Cr() {
  const { s, up } = useApp();
  return (
    <Mod t="Classe de Resistência" w={480}>
      <div className="grid gap-4">
        <p className="pvv">
          <b>{crT(s)}</b>
        </p>
        <ul className="cta2">
          {crP(s).map(([n, x], i) => (
            <li key={i}>
              <b>{i ? sn(n) : n}</b>
              {x}
            </li>
          ))}
        </ul>
        <div className="lin ali">
          <Ps
            l="Escudo, item ou efeito"
            v={s.crx}
            a={-20}
            b={20}
            on={(v) => up('campo cr', (x) => ({ ...x, crx: v }))}
          />
          <Ps
            l="Escrever à mão"
            v={s.crm}
            a={0}
            b={60}
            on={(v) => up('campo cr', (x) => ({ ...x, crm: v }))}
          />
        </div>
        {s.hk.obs >= 4 && (
          <Tg
            l="Premonição ligada"
            x={`Haki da Observação: +${s.hk.obs >= 8 ? 2 : 1}, com concentração`}
            v={!!s.on.prem}
            on={(v) => up('premonição', (x) => ({ ...x, on: { ...x.on, prem: v } }))}
          />
        )}
        {s.rc === 'lunariano' && (
          <Tg
            l="Forma Resiliente"
            x="+1 na CR. Sem controle do fogo"
            v={!!s.on.resi}
            on={(v) => up('forma', (x) => ({ ...x, on: { ...x.on, resi: v } }))}
          />
        )}
        {s.fru.es.includes('Casco Protetor') && (
          <Tg
            l="Casco"
            x="+2 na CR"
            v={!!s.on.casco}
            on={(v) => up('casco', (x) => ({ ...x, on: { ...x.on, casco: v } }))}
          />
        )}
        <p className="di">Zero no campo à mão deixa a conta automática.</p>
      </div>
    </Mod>
  );
}
function Ajustes() {
  const { s, up } = useApp();
  return (
    <Mod t="Ajustar máximos" w={520}>
      <div className="grid gap-4">
        <div className="lin ali">
          <Ps
            l="Vida a mais"
            v={s.pvx}
            a={-200}
            b={500}
            on={(v) => up('campo pvx', (x) => segue(x, { ...x, pvx: v }))}
          />
          <Ps
            l="Energia a mais"
            v={s.pex}
            a={-50}
            b={200}
            on={(v) => up('campo pex', (x) => segue(x, { ...x, pex: v }))}
          />
          <Ps
            l="Usuário a mais"
            v={s.pux}
            a={-50}
            b={200}
            on={(v) => up('campo pux', (x) => segue(x, { ...x, pux: v }))}
          />
          <Ps
            l="Deslocamento a mais"
            v={s.dsx}
            a={-9}
            b={30}
            on={(v) => up('campo dsx', (x) => ({ ...x, dsx: v }))}
          />
        </div>
        <Fd l="Vida máxima escrita à mão. Vazio volta para a conta">
          <input
            type="number"
            value={s.pvm || ''}
            onChange={(e) =>
              up('campo pvm', (x) => segue(x, { ...x, pvm: Math.max(0, +e.target.value || 0) }))
            }
          />
        </Fd>
      </div>
    </Mod>
  );
}
function Pericia({ k }: { k: string }) {
  const { s, up, open } = useApp(),
    p = PERS.find((q) => q.k === k)!;
  return (
    <Mod
      t={p.n}
      w={460}
      foot={
        <button
          className="b p gr"
          onClick={() => open(<Teste t={p.n} n={ABS[ix(p.a)].n} b={per(s, k)} />)}
        >
          Rolar {sn(per(s, k))}
        </button>
      }
    >
      <div className="grid gap-3">
        <Tg
          l="Treinada"
          x={`Soma a proficiência, ${sn(prof(s))}`}
          v={s.ps.includes(k)}
          on={(v) =>
            up('perícia', (x) => ({ ...x, ps: v ? [...x.ps, k] : x.ps.filter((q) => q !== k) }))
          }
        />
        <Tg
          l="Em dobro"
          x="Quando uma característica manda dobrar"
          v={s.dob.includes(k)}
          on={(v) =>
            up('perícia', (x) => ({ ...x, dob: v ? [...x.dob, k] : x.dob.filter((q) => q !== k) }))
          }
        />
      </div>
    </Mod>
  );
}
function ArmaEd({ id }: { id: string }) {
  const { s, up, close } = useApp(),
    w = s.ws.find((q) => q.id === id),
    m = (o: Partial<Arm>) =>
      up('campo arma', (x) => ({ ...x, ws: x.ws.map((q) => (q.id === id ? { ...q, ...o } : q)) }));
  if (!w) return null;
  return (
    <Mod
      t="Arma"
      w={560}
      foot={
        <>
          <button
            className="b per"
            onClick={() => {
              up('arma', (x) => ({ ...x, ws: x.ws.filter((q) => q.id !== id) }));
              close();
            }}
          >
            Apagar
          </button>
          <button className="b p" onClick={close}>
            Pronto
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <Fd l="Nome">
          <Tx v={w.n} on={(n) => m({ n })} />
        </Fd>
        <div className="g2">
          <Fd l="Dano. Escreva soco para usar o seu">
            <Tx v={w.d} on={(d) => m({ d })} />
          </Fd>
          <Fd l="Tipo">
            <Tx v={w.t} on={(t) => m({ t })} />
          </Fd>
          <Fd l="Alcance">
            <Tx v={w.al} on={(al) => m({ al })} />
          </Fd>
          <Fd l="Notas">
            <Tx v={w.x} on={(x) => m({ x })} />
          </Fd>
        </div>
        <div>
          <p className="lab">Habilidade</p>
          <div className="lin">
            {(
              [
                ['f', 'Força'],
                ['d', 'Destreza, à distância'],
                ['x', 'A melhor das duas'],
                ['m', 'Marcial, usa o soco'],
                ['s', 'Sabedoria'],
                ['e', 'Espírito'],
              ] as const
            ).map(([a, n]) => (
              <button key={a} className={`b s${w.a === a ? ' sel' : ''}`} onClick={() => m({ a })}>
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className="lin ali">
          <Ps l="Bônus da arma" v={w.b} a={-5} b={10} on={(b) => m({ b })} />
        </div>
        <Tg l="Sei usar" x="Soma a proficiência" v={w.pr} on={(pr) => m({ pr })} />
      </div>
    </Mod>
  );
}
export function Loja() {
  const { s, up, toast } = useApp(),
    [t, setT] = useState('Cortante'),
    G: [string, (a: (typeof ARMAS)[0]) => boolean][] = [
      ['Lâminas e hastes', (a) => ['f', 'x'].includes(a[3])],
      ['De longe', (a) => a[3] === 'd'],
      ['Marciais', (a) => a[3] === 'm'],
    ],
    g = G.find((q) => q[0] === t) ?? G[0];
  return (
    <Mod t="Armas" w={640}>
      <div className="grid gap-3">
        <div className="lin">
          <b className="mr-auto">{bl(s.ber)}</b>
          {G.map(([n]) => (
            <button key={n} className={`b s${g[0] === n ? ' sel' : ''}`} onClick={() => setT(n)}>
              {n}
            </button>
          ))}
        </div>
        {ARMAS.filter(g[1]).map((a) => (
          <div key={a[0]} className="lja">
            <span>
              <b>{a[0]}</b>
              <small>
                {a[1]} {a[2]}, {a[4]}
                {a[6] && `. ${a[6]}`}
              </small>
            </span>
            <button
              className="b s"
              onClick={() => {
                up('arma', (x) => ({ ...x, ws: [...x.ws, arma(a)] }));
                toast(`${a[0]} na mão`);
              }}
            >
              Pegar
            </button>
            <button
              className="b s p"
              onClick={() => {
                up('arma', (x) =>
                  log(
                    { ...x, ber: x.ber - a[5], ws: [...x.ws, arma(a)] },
                    'Comprou',
                    a[0],
                    bl(-a[5]),
                  ),
                );
                toast(`${a[0]} comprada`);
              }}
            >
              {bl(a[5])}
            </button>
          </div>
        ))}
      </div>
    </Mod>
  );
}
export function Ficha() {
  const { s, up, open, go } = useApp(),
    e = est(s.est),
    r = raca(s.rc),
    p = prf(s.pf),
    vr = r?.vr?.find((q) => q.k === s.vr),
    gr = GRAUS[grau(s)],
    PU = puM(s),
    PE = peM(s),
    si = (k: string) => {
      const q = PERS.find((z) => z.k === k)!;
      open(<Teste t={q.n} n={ABS[ix(q.a)].n} b={per(s, k)} />);
    };
  const m = modelo(s.tema),
    cima = ['mapa', 'cartas'].includes(m),
    L = <Leme m={m} />,
    tq = (
      <div className="tqs">
        <Tq
          n="Vida"
          sg="HP"
          v={s.pv}
          m={pvM(s)}
          t={s.pvt}
          c="pv"
          i="heart-organ"
          on={() => open(<Vida />)}
        />
        {(PE > 0 || s.pet > 0) && (
          <Tq
            n="Energia"
            sg="PE"
            t={s.pet}
            v={s.pe}
            m={PE}
            c="pe"
            i="fist"
            on={() => open(<Energia k="pe" />)}
          />
        )}
        {
          <Tq
            n="Usuário"
            sg="PU"
            t={s.put}
            v={s.pu}
            m={PU}
            c="pu"
            i="trophy"
            on={() => open(<Energia k="pu" />)}
          />
        }
      </div>
    );
  const col = ['bordo', 'jornal', 'mural'].includes(m),
    c1 = (
      <div className="cl1">
        {!col && <Cartaz />}
        {(!s.rc || !s.est) && (
          <button className="b p gr" onClick={() => go('guia')}>
            Montar o personagem
          </button>
        )}
        <Pn t="Quem é">
          <dl className="qm">
            <div>
              <dt>Raça</dt>
              <dd>
                {r ? (
                  <button
                    onClick={() =>
                      open(
                        s.px.r ? (
                          <Info t={nmR(s)}>
                            <p className="lead">{s.px.r.x}</p>
                            {[...tR(s).t, ...tR(s).r].map(([n, x]) => (
                              <p key={n}>
                                <b>{n}.</b> {x}
                              </p>
                            ))}
                          </Info>
                        ) : (
                          <Mod t={r.n} w={760}>
                            <BlocoRaca k={r.k} nu />
                          </Mod>
                        ),
                      )
                    }
                  >
                    {nmR(s)}
                    {vr && `, ${vr.n}`}
                  </button>
                ) : (
                  'Escolha'
                )}
              </dd>
            </div>
            <div>
              <dt>Estilo</dt>
              <dd>
                {e ? (
                  <button onClick={() => go('golpes')}>
                    {nmE(s)}
                    {e.sub && s.sub && `, ${e.sub.o.find((o) => o[0] === s.sub)?.[1]}`}
                  </button>
                ) : (
                  'Escolha'
                )}
              </dd>
            </div>
            <div>
              <dt>Ofício</dt>
              <dd>
                <button onClick={() => go('pessoa')}>
                  {nmP(s) || 'Escolha'}
                  {p && p.es.length > 0 && `, ${gr[0]}`}
                </button>
              </dd>
            </div>
            <div>
              <dt>Auxiliar</dt>
              <dd>
                <button onClick={() => go('pessoa')}>
                  {s.auxs.map((a) => `${prf(a.k)?.n}, ${nomeG(a.g)}`).join('. ') || 'Nenhum'}
                </button>
              </dd>
            </div>
            {s.fru.t && (
              <div>
                <dt>Fruta</dt>
                <dd>
                  <button onClick={() => go('poderes')}>{s.fru.n || 'Sem nome'}</button>
                </dd>
              </div>
            )}
            <div>
              <dt>Sonho</dt>
              <dd>{s.son || 'Todo mundo tem um'}</dd>
            </div>
          </dl>
        </Pn>
        <Jeito />
        <PnTre />
        <Pn
          t="Condições"
          end={
            s.cond.length > 0 && (
              <button className="b s" onClick={() => up('condição', (x) => ({ ...x, cond: [] }))}>
                Limpar
              </button>
            )
          }
        >
          {s.cond.map((c) => (
            <p key={c} className="cnd">
              <b>{c}</b>
              {COND[c]?.[1]}
              <IB
                n="x"
                t={`Tirar ${c}`}
                s={16}
                on={() => up('condição', (x) => ({ ...x, cond: x.cond.filter((q) => q !== c) }))}
              />
            </p>
          ))}
          <button className="b s" onClick={() => open(<Conds />)}>
            {s.cond.length ? 'Pôr outra' : 'Nenhuma. Pôr uma'}
          </button>
        </Pn>
      </div>
    ),
    c2 = (
      <div className="cl2">
        {!cima && L}
        {m !== 'arena' && tq}
        <div className="nms">
          <button onClick={() => open(<Cr />)}>
            <b>{crT(s)}</b>CR
          </button>
          <button onClick={() => open(<Teste t="Iniciativa" n="Destreza" b={inic(s)} />)}>
            <b>{sn(inic(s))}</b>Iniciativa
          </button>
          <button onClick={() => open(<Ajustes />)}>
            <b>{mt(desl(s))} m</b>Deslocamento
          </button>
          <button onClick={() => open(<Descanso />)}>
            <b>{s.dv}</b>Dados de vida
          </button>
          <button
            onClick={() =>
              open(
                <Info t="Proficiência">
                  <p>
                    Soma no que você treinou: perícias, resistências, armas e técnicas. Sobe a cada
                    quatro níveis.
                  </p>
                </Info>,
              )
            }
          >
            <b>{sn(prof(s))}</b>Proficiência
          </button>
          <button className={s.ex ? 'al' : ''} onClick={() => open(<Exaustao />)}>
            <b>{s.ex}</b>Exaustão
          </button>
        </div>
        <div className="bt2">
          <button className="b p gr" onClick={() => open(<Rolar />)}>
            <Ic n="rolling-dices" s={26} />
            Rolar
          </button>
          <button className="b gr" onClick={() => open(<Descanso />)}>
            <Ic n="bed" s={26} />
            Descansar
          </button>
          <button className="b gr" onClick={() => open(<Sessao />)}>
            <Ic n="laurels" s={26} />
            Fim de sessão
          </button>
        </div>
        <Pn
          t="Ataques"
          end={
            <>
              {nAtq(s) > 1 && <span className="chp">{nAtq(s)} por ação</span>}
              <button className="b s" onClick={() => open(<Loja />)}>
                Armas
              </button>
              <IB
                n="mais"
                t="Arma nova"
                on={() => {
                  const w = novaArm();
                  up('arma', (x) => ({ ...x, ws: [...x.ws, w] }));
                  open(<ArmaEd id={w.id} />);
                }}
              />
            </>
          }
        >
          {extraD(s) && e && (
            <p className="di mb-2">
              {e.ex}: {extraD(s)}
            </p>
          )}
          <ul className="atl">
            {s.ws.map((w) => (
              <li key={w.id}>
                <button className="atb" onClick={() => open(<Ataque id={w.id} />)}>
                  <b>{w.n}</b>
                  <small>
                    {w.t}, {w.al}
                  </small>
                  <em>{sn(atkA(s, w))}</em>
                  <strong>
                    {dadoA(s, w)}
                    {danA(s, w) ? sn(danA(s, w)) : ''}
                  </strong>
                </button>
                <IB n="lapis" t={`Editar ${w.n}`} s={18} on={() => open(<ArmaEd id={w.id} />)} />
              </li>
            ))}
          </ul>
          {!s.ws.length && <p className="vaz">Mãos vazias.</p>}
        </Pn>
      </div>
    );
  return (
    <div className={`fol f-${m || 'conves'}`}>
      <Topo m={m} s={s} />
      {cima && <div className="hi">{L}</div>}
      {m === 'arena' && <div className="hi">{tq}</div>}
      {col && (
        <div className="cl0">
          <Cartaz />
        </div>
      )}
      {col && c2}
      {c1}
      {!col && c2}
      <div className="cl3">
        <Pn t="Resistências">
          <div className="rss">
            {ABS.map((a) => (
              <button
                key={a.k}
                className={resT(s, a.k) ? 'on' : ''}
                onClick={() =>
                  open(<Teste t={`Resistência de ${a.n}`} n="resistência" b={res(s, a.k)} res />)
                }
              >
                <b>{sn(res(s, a.k))}</b>
                {a.s}
              </button>
            ))}
          </div>
        </Pn>
        <Pn t="Perícias">
          <ul className="prs">
            {PERS.map((q) => {
              const t = s.ps.includes(q.k);
              return (
                <li key={q.k} className={t || s.dob.includes(q.k) ? 'on' : ''}>
                  <button
                    className="prm"
                    aria-label={`Treino de ${q.n}`}
                    onClick={() => open(<Pericia k={q.k} />)}
                  >
                    <i>{s.dob.includes(q.k) ? '★' : ''}</i>
                  </button>
                  <button className="prb" onClick={() => si(q.k)}>
                    <span>{q.n}</span>
                    <small>{ABS[ix(q.a)].s}</small>
                    <b>{sn(per(s, q.k))}</b>
                  </button>
                </li>
              );
            })}
          </ul>
        </Pn>
        {s.auxs.map((a) => {
          const q = prf(a.k);
          return (
            q && (
              <Pn key={a.k} t={q.n} end={<span className="chp">Auxiliar, {nomeG(a.g)}</span>}>
                <ul className="prs of">
                  {q.es.map(([n, x]) => (
                    <li key={n} className={a.g >= 3 ? 'on' : ''}>
                      <button
                        className="prb"
                        onClick={() =>
                          open(<Teste t={n} n={`Sabedoria. ${x}`} b={oficioA(s, a.g)} />)
                        }
                      >
                        <span>
                          {n}
                          <small>{x}</small>
                        </span>
                        <b>{sn(oficioA(s, a.g))}</b>
                      </button>
                    </li>
                  ))}
                </ul>
              </Pn>
            )
          );
        })}
        {p && p.es.length > 0 && (
          <Pn t={nmP(s)} end={<span className="chp">{gr[0]}</span>}>
            <ul className="prs of">
              {p.es.map(([n, x]) => (
                <li key={n} className={s.nv >= 4 ? 'on' : ''}>
                  <button
                    className="prb"
                    onClick={() => open(<Teste t={n} n={`Sabedoria. ${x}`} b={oficio(s)} />)}
                  >
                    <span>
                      {n}
                      <small>{x}</small>
                    </span>
                    <b>{sn(oficio(s))}</b>
                  </button>
                </li>
              ))}
            </ul>
            <p className="di mt-2">
              {gr[2]}. Página {p.pg}.
            </p>
            <button
              className="lk"
              onClick={() =>
                open(
                  <Mod t={nmP(s)} w={820}>
                    <TabOf k={p.k} i={stepP(s.nv)} />
                  </Mod>,
                )
              }
            >
              Tudo o que este ofício faz
            </button>
          </Pn>
        )}
      </div>
      <div className="rtw">
        <Rota />
      </div>
    </div>
  );
}
function Conds() {
  const { s, up } = useApp();
  return (
    <Mod t="Condições" w={720}>
      <div className="cnl">
        {Object.entries(COND).map(([n, [, x]]) => (
          <button
            key={n}
            className={s.cond.includes(n) ? 'on' : ''}
            aria-pressed={s.cond.includes(n)}
            onClick={() =>
              up('condição', (z) => ({
                ...z,
                cond: z.cond.includes(n) ? z.cond.filter((q) => q !== n) : [...z.cond, n],
              }))
            }
          >
            <b>{n}</b>
            <small>{x}</small>
          </button>
        ))}
      </div>
    </Mod>
  );
}
export const apagar = askConfirm;
export { Tag };
