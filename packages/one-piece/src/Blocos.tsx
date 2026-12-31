/* Blocos grandes de leitura: estilos, raças, tabelas de nível, escolhas e o livro de técnicas. */
import { useState } from 'react';
import { ABS, COND, ESTILOS, MAES, PERS, RACAS, type Ab } from './dados';
import { AJR, CULT, RAC2 } from './banco1';
import { ESCS, EST2 } from './banco2';
import { bl, est, extraD, grMax, ix, nAtq, prof, raca, sn, soco, tid, vazia, type S } from './calc';
import { TECS, type TL } from './tecs';
import { ABN, AC, deTL } from './golpe';
import { Busca, Ic, Mod, Pn, hit, useApp } from './ui';
const nome = (k: Ab) => ABS[ix(k)].n,
  vg = (n: number) => String(n).replace('.', ',');
/** Tudo que o estilo ganha, nível por nível. */
export function TabEst({ k, nv = 0 }: { k: string; nv?: number }) {
  const e = est(k)!,
    z = { ...vazia(), est: k },
    S1 = (n: number): S => ({ ...z, nv: n }),
    ex = !!extraD(S1(1)),
    sc = !!e.desarm || k === 'ciborgue',
    g = (n: number) => grMax(n),
    PV = (n: number) => e.dv + (n - 1) * (e.dv / 2 + 1);
  return (
    <div className="tbs">
      <table>
        <thead>
          <tr>
            <th>Nível</th>
            <th>Prof.</th>
            <th>Vida</th>
            <th>Energia</th>
            {sc && <th>Soco</th>}
            {ex && (
              <th>{k === 'oni' ? 'Sede de sangue' : e.ex === 'Desarmado' ? 'Extra' : e.ex}</th>
            )}
            <th>Ataques</th>
            <th>Técnicas</th>
            <th>O que você ganha</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
            const s = S1(n),
              f = e.c.filter((c) => c[1] === n).map((c) => c[0]),
              inc = [4, 8, 12, 16, 19].includes(n) || (k === 'rokushiki' && (n === 6 || n === 14));
            return (
              <tr key={n} className={n === nv ? 'on' : ''}>
                <th>{n}</th>
                <td>+{prof(s)}</td>
                <td>{PV(n)}</td>
                <td>{2 * n}</td>
                {sc && <td>{soco(s)}</td>}
                {ex && <td>{extraD(s)}</td>}
                <td>{nAtq(s)}</td>
                <td>{g(n) ? `${g(n)}º grau` : '-'}</td>
                <td className="lg">
                  {[
                    ...f,
                    ...(inc ? ['Incremento de habilidade'] : []),
                    ...(g(n) > g(n - 1) ? [`Técnicas de ${g(n)}º grau`] : []),
                    ...(n === 12 ? ['Desperta o Haki'] : []),
                  ].join(', ') || 'Mais vida e energia'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="di tbn">
        Vida pelo valor fixo do dado. Some a base da raça e a Constituição de cada nível.
      </p>
    </div>
  );
}
export const Inicio = ({ k }: { k: string }) => {
  const e = est(k)!,
    x = EST2[k];
  return (
    <dl className="ini0">
      <div>
        <dt>Dado de vida</dt>
        <dd>d{e.dv}</dd>
      </div>
      <div>
        <dt>Vida no nível 1</dt>
        <dd>{e.dv} + Constituição + a base da raça</dd>
      </div>
      <div>
        <dt>Vida por nível</dt>
        <dd>
          d{e.dv}, ou {e.dv / 2 + 1}, + Constituição
        </dd>
      </div>
      <div>
        <dt>Energia</dt>
        <dd>2 por nível</dd>
      </div>
      <div>
        <dt>Habilidade principal</dt>
        <dd>{e.pa}</dd>
      </div>
      <div>
        <dt>Resistências</dt>
        <dd>{e.res.map(nome).join(' e ')}</dd>
      </div>
      <div>
        <dt>Armas que sabe usar</dt>
        <dd>{x?.ar}</dd>
      </div>
      {x?.kit && (
        <div>
          <dt>Kits que sabe usar</dt>
          <dd>{x.kit}</dd>
        </div>
      )}
      <div>
        <dt>Perícias</dt>
        <dd>
          {e.np}
          {e.ps.length < 14
            ? ` entre ${e.ps.map((p) => PERS.find((q) => q.k === p)!.n).join(', ')}`
            : ' quaisquer'}
        </dd>
      </div>
      <div>
        <dt>Começa com</dt>
        <dd>{e.eq}</dd>
      </div>
      <div>
        <dt>Dinheiro</dt>
        <dd>
          {e.ber[0]}d{e.ber[1]} vezes ฿ 1.000. Na média,{' '}
          {bl(((e.ber[0] * (e.ber[1] + 1)) / 2) * 1000)}
        </dd>
      </div>
      <div>
        <dt>CD das técnicas</dt>
        <dd>8 + proficiência + {e.at.map(nome).join(' ou ')}</dd>
      </div>
    </dl>
  );
};
export const Carac = ({ k, ate = 20, nv = 20 }: { k: string; ate?: number; nv?: number }) => {
  const e = est(k)!,
    f = EST2[k]?.f ?? {};
  return (
    <div className="crs um">
      {e.c
        .filter((c) => c[1] <= ate)
        .map(([n, v, pg, x]) => (
          <p key={n} className={v > nv ? 'ft' : ''}>
            <b>{n}</b>
            <i>{v}</i>
            <span>{f[n] ?? `${x}.`}</span>
            <small>
              Nível {v}, página {pg}
            </small>
          </p>
        ))}
    </div>
  );
};
export function BlocoEst({ k, nv }: { k: string; nv?: number }) {
  const e = est(k)!;
  return (
    <Pn t={e.n} end={<Ic n={e.i} s={44} />}>
      <p className="lead mb-3">{e.x}</p>
      <h3 className="sth">Como começa</h3>
      <Inicio k={k} />
      {e.sub && (
        <>
          <h3 className="sth mt-5">{e.sub.t}</h3>
          {e.sub.o.map(([a, n, x]) => (
            <p key={a} className="tl">
              <b>{n}.</b> {x}.
            </p>
          ))}
        </>
      )}
      <h3 className="sth mt-5">Nível por nível</h3>
      <TabEst k={k} nv={nv} />
      <h3 className="sth mt-5">Características</h3>
      <Carac k={k} />
      {ESCS.filter((q) => q.e === k).map((q) => (
        <details key={q.k} className="dts mt-3">
          <summary>
            {q.t}: {q.o.length} opções
          </summary>
          <p className="di">{q.x}.</p>
          {q.o.map(([n, x]) => (
            <p key={n} className="tl">
              <b>{n}.</b> {x}
            </p>
          ))}
        </details>
      ))}
      <p className="di mt-3">Página {e.pg} do livro.</p>
    </Pn>
  );
}
export function BlocoRaca({ k, nu }: { k: string; nu?: boolean }) {
  const r = raca(k)!,
    q = RAC2[k],
    c = (
      <>
        <p className="lead">{q.ped}</p>
        <dl className="ini0 mt-3">
          <div>
            <dt>Vida base</dt>
            <dd>{r.pv}</dd>
          </div>
          <div>
            <dt>Deslocamento</dt>
            <dd>{vg(r.ds)} m</dd>
          </div>
          <div>
            <dt>Nado</dt>
            <dd>{vg(r.nd)} m</dd>
          </div>
          <div>
            <dt>Tamanho</dt>
            <dd>{r.tam}</dd>
          </div>
          <div>
            <dt>Altura</dt>
            <dd>{q.alt}</dd>
          </div>
          <div>
            <dt>Peso</dt>
            <dd>{q.peso}</dd>
          </div>
          <div>
            <dt>Ajuste de habilidade</dt>
            <dd>{AJR}</dd>
          </div>
        </dl>
        {r.dica && <p className="avs mt-3">{r.dica}.</p>}
        <h3 className="sth mt-4">O que ganha</h3>
        {q.t.map(([n, x]) => (
          <p key={n} className="tl">
            <b>{n}.</b> {x}
          </p>
        ))}
        {q.r.length > 0 && <h3 className="sth mt-4">O lado ruim</h3>}
        {q.r.map(([n, x]) => (
          <p key={n} className="tl">
            <b className="de">{n}.</b> {x}
          </p>
        ))}
        {r.vr && (
          <>
            <h3 className="sth mt-4">Variantes</h3>
            {r.vr.map((v) => (
              <p key={v.k} className="tl">
                <b>{v.n}.</b> {v.x}.
              </p>
            ))}
          </>
        )}
        {q.ex?.map(([n, x]) => (
          <p key={n} className="tl">
            <b>{n}.</b> {x}
          </p>
        ))}
        <h3 className="sth mt-4">Traços culturais</h3>
        <p>{CULT}</p>
        <p className="di mt-3">Página {r.pg} do livro.</p>
      </>
    );
  return nu ? (
    c
  ) : (
    <Pn t={r.n} end={<Ic n={r.i} s={44} />}>
      {c}
    </Pn>
  );
}
/** Comparação lado a lado. */
export const TabRacas = ({ on = '' }: { on?: string }) => (
  <div className="tbs">
    <table>
      <thead>
        <tr>
          <th>Raça</th>
          <th>Vida</th>
          <th>Terra</th>
          <th>Nado</th>
          <th>Tamanho</th>
          <th>Altura</th>
          <th>Para começar</th>
        </tr>
      </thead>
      <tbody>
        {RACAS.map((r) => (
          <tr key={r.k} className={r.k === on ? 'on' : ''}>
            <th>{r.n}</th>
            <td>{r.pv}</td>
            <td>{vg(r.ds)} m</td>
            <td>{vg(r.nd)} m</td>
            <td>{r.tam}</td>
            <td>{RAC2[r.k].alt}</td>
            <td>{r.dica ? `Nível ${r.dica.match(/\d+/)?.[0]}` : 'Nível 1'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
export const TabEsts = ({ on = '' }: { on?: string }) => (
  <div className="tbs">
    <table>
      <thead>
        <tr>
          <th>Estilo</th>
          <th>Dado</th>
          <th>Vida no 10</th>
          <th>Usa</th>
          <th>Resistências</th>
          <th>Perícias</th>
          <th>Dinheiro médio</th>
        </tr>
      </thead>
      <tbody>
        {ESTILOS.map((e) => (
          <tr key={e.k} className={e.k === on ? 'on' : ''}>
            <th>{e.n}</th>
            <td>d{e.dv}</td>
            <td>{e.dv + 9 * (e.dv / 2 + 1)}</td>
            <td>{e.pa}</td>
            <td>{e.res.map(nome).join(', ')}</td>
            <td>{e.np}</td>
            <td>{bl(((e.ber[0] * (e.ber[1] + 1)) / 2) * 1000)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
/* ---------- escolhas do estilo ---------- */
export function Escolhas() {
  const { s, open } = useApp(),
    l = ESCS.filter((q) => q.e === s.est && q.q(s.nv) > 0);
  if (!l.length) return null;
  return (
    <Pn t="Escolhas do estilo">
      <div className="g2">
        {l.map((q) => {
          const t = s.esc[q.k] ?? [],
            n = q.q(s.nv),
            abre = () => open(<Opc k={q.k} />);
          return (
            <div key={q.k} className="eco">
              <header>
                <h3>{q.t}</h3>
                <span className="chp">
                  {t.length} de {n}
                </span>
                <button className={`b s${t.length < n ? ' p' : ''}`} onClick={abre}>
                  {t.length < n ? 'Escolher' : 'Trocar'}
                </button>
              </header>
              {t.map((o) => (
                <p key={o} className="tl">
                  <b>{o}.</b> {q.o.find((z) => z[0] === o)?.[1]}
                </p>
              ))}
              {!t.length && <p className="di">{q.x}.</p>}
            </div>
          );
        })}
      </div>
    </Pn>
  );
}
function Opc({ k }: { k: string }) {
  const { s, up } = useApp(),
    q = ESCS.find((z) => z.k === k)!,
    t = s.esc[k] ?? [],
    n = q.q(s.nv);
  return (
    <Mod t={q.t} w={860}>
      <p className="mb-3">
        {q.x}. No seu nível cabem {n}, e você tem {t.length}.
      </p>
      <div className="fch2">
        {q.o.map(([a, x]) => {
          const on = t.includes(a);
          return (
            <article key={a} className={on ? 'on' : ''}>
              <button
                aria-pressed={on}
                onClick={() =>
                  up('escolha', (z) => ({
                    ...z,
                    esc: { ...z.esc, [k]: on ? t.filter((o) => o !== a) : [...t, a] },
                  }))
                }
              >
                <b>{a}</b>
                <span>{x}</span>
              </button>
            </article>
          );
        })}
      </div>
      {t.length > n && <p className="avs mt-3">Passou do número do seu nível.</p>}
    </Mod>
  );
}
/* ---------- técnicas por extenso ---------- */
const DUR = (d: string) => (d ? ` Dura ${d}.` : '');
/** A técnica contada em frases, com os números de quem usa. */
export const conta = (t: TL, s?: S): string => {
  const g = s ? deTL(s, t) : null,
    rs = [...t[9]].map((q) => ABN[q]).join(' ou '),
    co = t[10].join(' e '),
    l: string[] = [];
  const ac =
    {
      A: 'Gasta a sua ação',
      V: 'Entra no lugar de um dos seus ataques',
      B: 'Gasta a ação bônus',
      R: 'É uma reação',
    }[t[4]] ?? AC[t[4]];
  l.push(`${ac}${t[5] ? `, com alcance: ${t[5].toLowerCase()}` : ''}.`);
  if (t[7])
    l.push(
      t[8] === 'a'
        ? `Jogada de ataque${g ? ` (${sn(g.at)})` : ''} contra a CR. Acertou, causa ${t[7]}.`
        : t[8] === 's'
          ? `Quem estiver na área testa ${rs || 'Destreza'}${g ? `, CD ${g.cd}` : ''}: ${t[7]} de dano, ou metade se passar.`
          : `Causa ${t[7]}${t[8] === 'auto' ? ' sem precisar de jogada' : ''}.`,
    );
  if (co)
    l.push(
      rs && t[8] !== 's'
        ? `O alvo testa ${rs}${g ? `, CD ${g.cd}` : ''}. Se falhar, fica ${co}: ${t[10]
            .map((c) => COND[c]?.[1].toLowerCase())
            .filter(Boolean)
            .join('; ')}.`
        : `Deixa ${co}: ${t[10]
            .map((c) => COND[c]?.[1].toLowerCase())
            .filter(Boolean)
            .join('; ')}.`,
    );
  else if (rs && t[8] !== 's') l.push(`O alvo resiste com ${rs}${g ? `, CD ${g.cd}` : ''}.`);
  if (t[13]) l.push(`${t[13]}.`);
  const z = l.join(' ') + DUR(t[6]);
  return z + (t[11] ? ' Pode virar ataque combinado com um aliado.' : '');
};
const DON = (k: string) => {
  const [a, b] = k.split(':');
  if (a === 'm') return MAES.find((m) => m[0] === b)?.[1] ?? 'Maestria';
  const e = est(a);
  return `${e?.n ?? a}${b ? `, ${e?.sub?.o.find((o) => o[0] === b)?.[1] ?? b}` : ''}`;
};
export function LivroTec({ ini = '' }: { ini?: string }) {
  const { s } = useApp(),
    [e, setE] = useState(ini),
    [g, setG] = useState(0),
    [q, setQ] = useState(''),
    l = TECS.filter(
      (t) =>
        (!e || (e === 'm' ? t[0].startsWith('m:') : t[0].split(':')[0] === e)) &&
        (!g || t[1] === g) &&
        hit(q, t[2], t[7], t[10].join(' '), t[13]),
    );
  return (
    <>
      <div className="lin mb-3">
        <select
          className="nds"
          aria-label="Estilo"
          value={e}
          onChange={(z) => setE(z.target.value)}
        >
          <option value="">Todos os estilos</option>
          {ESTILOS.map((z) => (
            <option key={z.k} value={z.k}>
              {z.n}
            </option>
          ))}
          <option value="m">Maestrias</option>
        </select>
        {[0, 1, 2, 3, 4, 5, 6].map((n) => (
          <button key={n} className={`b s${g === n ? ' sel' : ''}`} onClick={() => setG(n)}>
            {n ? `${n}º` : 'Todos os graus'}
          </button>
        ))}
        <Busca v={q} on={setQ} />
      </div>
      <p className="di mb-2">{l.length} técnicas</p>
      <div className="lvt">
        {l.map((t) => (
          <article key={tid(t)}>
            <header>
              <i>{t[1]}º</i>
              <h3>{t[2]}</h3>
              <em>{t[3]} PE</em>
            </header>
            <p className="di">{DON(t[0])}</p>
            {t[7] && (
              <p>
                <b>{t[7]}</b>
              </p>
            )}
            <p>{conta(t, t[0].split(':')[0] === s.est ? s : undefined)}</p>
            <small className="di">Página {t[12]}</small>
          </article>
        ))}
      </div>
    </>
  );
}
