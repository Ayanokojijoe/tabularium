/* Méritos e promoções, para o mestre controlar a mesa. */
import { useState } from 'react';
import { uid, type S } from './calc';
import { MERS, PATS } from './dados';
import { Divisa } from './arte';
import type { Mr } from './mesa';
import { IB, Pn, Ps, Tx, useApp } from './ui';
const REG = [
  'Alcançar os méritos da patente.',
  'Ter uma conduta minimamente aceitável dentro da Marinha.',
  'Receber autorização de um superior.',
];
export function Meritos({ gp }: { gp: { id: string; s: S }[] }) {
  const { mesa: m, setMesa } = useApp(),
    [n, setN] = useState(''),
    [q, setQ] = useState(0),
    mu = (id: string, o: Partial<Mr>) =>
      setMesa((x) => ({ ...x, mar: x.mar.map((c) => (c.id === id ? { ...c, ...o } : c)) })),
    fx = gp.filter(({ s }) => s.lado === 'm' && !m.mar.some((c) => c.n === (s.nome || 'Sem nome')));
  return (
    <>
      <Pn
        t="Controle dos jogadores"
        end={
          fx.length > 0 && (
            <button
              className="b s"
              onClick={() =>
                setMesa((x) => ({
                  ...x,
                  mar: [
                    ...x.mar,
                    ...fx.map(({ s }) => ({
                      id: uid(),
                      n: s.nome || 'Sem nome',
                      mer: s.mer,
                      pat: Math.min(17, s.pat),
                    })),
                  ],
                }))
              }
            >
              Trazer das fichas
            </button>
          )
        }
      >
        <p className="lab">O que fizeram</p>
        <div className="lin mb-4">
          {MERS.map(([x, v], i) => (
            <button
              key={x}
              className={`b s${q === i ? ' sel' : ''}`}
              aria-pressed={q === i}
              onClick={() => setQ(i)}
            >
              {x} <b>+{v}</b>
            </button>
          ))}
        </div>
        {m.mar.length ? (
          <ul className="mrt">
            {m.mar.map((c) => {
              const p = PATS[c.pat],
                x = PATS[c.pat + 1],
                ok = x && c.mer >= x.mer;
              return (
                <li key={c.id}>
                  <Divisa p={c.pat} s={58} />
                  <div className="min-w-0">
                    <Tx aria-label="Nome" v={c.n} on={(v) => mu(c.id, { n: v })} />
                    <small>
                      {p.n}.{' '}
                      {x
                        ? ok
                          ? `Já pode ser ${x.n}`
                          : `Faltam ${x.mer - c.mer} para ${x.n}`
                        : 'Topo da carreira'}
                    </small>
                  </div>
                  <Ps
                    h
                    l={`Méritos de ${c.n}`}
                    v={c.mer}
                    a={-99}
                    b={9999}
                    on={(v) => mu(c.id, { mer: v })}
                  />
                  <div className="lin">
                    <button className="b s" onClick={() => mu(c.id, { mer: c.mer + MERS[q][1] })}>
                      +{MERS[q][1]} pelo feito
                    </button>
                    <button
                      className={`b s${ok ? ' p' : ''}`}
                      disabled={!x}
                      onClick={() => mu(c.id, { pat: c.pat + 1 })}
                    >
                      Promover
                    </button>
                    <button
                      className="b s"
                      disabled={!c.pat}
                      onClick={() => mu(c.id, { pat: c.pat - 1 })}
                    >
                      Rebaixar
                    </button>
                    <IB
                      n="x"
                      t={`Tirar ${c.n}`}
                      on={() => setMesa((z) => ({ ...z, mar: z.mar.filter((w) => w.id !== c.id) }))}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="vaz">Nenhum marinheiro na lista. Escreva o nome de cada jogador.</p>
        )}
        <form
          className="lin nw mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!n.trim()) return;
            setMesa((x) => ({ ...x, mar: [...x.mar, { id: uid(), n: n.trim(), mer: 0, pat: 0 }] }));
            setN('');
          }}
        >
          <Tx aria-label="Jogador" placeholder="Nome do jogador" v={n} on={setN} />
          <button className="b p">Pôr na lista</button>
        </form>
      </Pn>
      <div className="g2">
        <Pn t="Para subir de patente">
          <ol className="rgn">
            {REG.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
          <p className="mt-3">
            Dá para negar ou adiar por insubordinação, corrupção ou abandono de missão. O mesmo
            feito não vale duas vezes.
          </p>
        </Pn>
        <Pn t="Patentes">
          <div className="tbs">
            <table>
              <thead>
                <tr>
                  <th>Patente</th>
                  <th>Méritos</th>
                  <th>O que pode</th>
                </tr>
              </thead>
              <tbody>
                {PATS.map((p) => (
                  <tr key={p.n}>
                    <th>{p.n}</th>
                    <td>{p.mer}</td>
                    <td className="lg">{p.x}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Pn>
      </div>
    </>
  );
}
