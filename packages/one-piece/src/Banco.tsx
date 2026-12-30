/* O banco: tudo que tem preço, em Bellys ou em experiência. */
import { useState } from 'react';
import { ARMAS, COMS, MADS, NAVS, TREI } from './dados';
import { TRE2 } from './banco1';
import { BANCO, FORJA, RAR, TEMPO } from './banco3';
import { arma, bl, log, uid, type S } from './calc';
import { novo } from './catal';
import { Busca, Fd, IB, Ic, Mod, Pn, Tx, hit, useApp } from './ui';
export const poe = (x: S, n: string, p: number, nota = ''): S => {
  const i = x.eq.findIndex((e) => e.n === n);
  return log(
    {
      ...x,
      ber: x.ber - p,
      eq:
        i >= 0
          ? x.eq.map((e, j) => (j === i ? { ...e, q: e.q + 1 } : e))
          : [...x.eq, { id: uid(), n, q: 1, x: nota }],
    },
    p ? 'Comprou' : 'Pegou',
    n,
    p ? bl(-p) : '',
  );
};
function Item({ era }: { era?: string }) {
  const { s, up, close } = useApp(),
    a = era ? s.cri.loja.find((c) => c[0] === era) : undefined,
    [n, setN] = useState(a?.[0] ?? ''),
    [x, setX] = useState(a?.[1] ?? ''),
    [p, setP] = useState(a?.[2] ?? 1000);
  return (
    <Mod
      t={era ? 'Mudar o item' : 'Item novo'}
      w={520}
      foot={
        <>
          {era && (
            <button
              className="b per"
              onClick={() => {
                up('item', (z) => ({
                  ...z,
                  cri: { ...z.cri, loja: z.cri.loja.filter((c) => c[0] !== era) },
                }));
                close();
              }}
            >
              Apagar
            </button>
          )}
          <button
            className="b p gr"
            disabled={!n.trim()}
            onClick={() => {
              up('item', (z) => novo(z, 'loja', [n.trim(), x, p], era));
              close();
            }}
          >
            Guardar
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <Fd l="Nome">
          <Tx v={n} on={setN} />
        </Fd>
        <Fd l="O que faz">
          <Tx area rows={3} v={x} on={setX} />
        </Fd>
        <Fd l="Preço em Bellys">
          <input
            type="number"
            value={p}
            onChange={(e) => setP(Math.max(0, +e.target.value || 0))}
          />
        </Fd>
      </div>
    </Mod>
  );
}
export function Banco() {
  const { s, up, open, toast, go } = useApp(),
    [t, setT] = useState('Armas'),
    [q, setQ] = useState(''),
    pr = (n: number) => n.toLocaleString('pt-BR'),
    CAT: [string, string][] = [
      ['Armas', 'crossed-swords'],
      ...BANCO.map((b) => [b[0], b[1]] as [string, string]),
      ['Navio', 'caravel'],
      ['Forja', 'anvil'],
      ['Treinos', 'weight-lifting-up'],
      ['Ofícios', 'toolbox'],
      ['Meus itens', 'swap-bag'],
    ],
    tudo = q.trim().length > 1,
    b = BANCO.find((z) => z[0] === t);
  const compra = (n: string, p: number, x = '') => {
      up('compra', (z) => poe(z, n, p, x));
      toast(p > s.ber ? `${n}: comprado fiado` : `${n} na bagagem`);
    },
    L = (n: string, x: string, p: number, r = '', pega?: () => void, ed?: () => void) => (
      <div key={n + x} className="lja">
        <span>
          <b>{n}</b>
          <small>
            {x}
            {r && <em className={`rr r-${r}`}>{RAR[r]}</em>}
          </small>
        </span>
        {ed && <IB n="lapis" t={`Editar ${n}`} s={18} on={ed} />}
        <button
          className="b s"
          onClick={() => (pega ? pega() : up('item', (z) => poe(z, n, 0, x)))}
        >
          Pegar
        </button>
        <button className={`b s p`} onClick={() => compra(n, p, x)}>
          {bl(p)}
        </button>
      </div>
    ),
    arm = (a: (typeof ARMAS)[0]) => (
      <div key={a[0]} className="lja">
        <span>
          <b>{a[0]}</b>
          <small>
            {a[1]} {a[2].toLowerCase()}, {a[4]}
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
              log({ ...x, ber: x.ber - a[5], ws: [...x.ws, arma(a)] }, 'Comprou', a[0], bl(-a[5])),
            );
            toast(`${a[0]} comprada`);
          }}
        >
          {bl(a[5])}
        </button>
      </div>
    );
  return (
    <Pn
      t="Banco de preços"
      end={
        <>
          <b className="nmb">{bl(s.ber)}</b>
          <button className="b s" onClick={() => open(<Item />)}>
            Criar um item
          </button>
        </>
      }
    >
      <div className="bnc">
        <nav aria-label="Categorias">
          {CAT.map(([n, i]) => (
            <button
              key={n}
              className={t === n && !tudo ? 'on' : ''}
              aria-pressed={t === n}
              onClick={() => {
                setT(n);
                setQ('');
              }}
            >
              <Ic n={i} s={24} />
              {n}
            </button>
          ))}
        </nav>
        <div className="min-w-0">
          <Busca v={q} on={setQ} p="Buscar em tudo" />
          {tudo ? (
            <div className="mt-3">
              {ARMAS.filter((a) => hit(q, a[0], a[2], a[6])).map(arm)}
              {BANCO.flatMap((c) => c[2].filter((z) => hit(q, z[0], z[3], c[0]))).map((z) =>
                L(z[0], z[3], z[1], z[2]),
              )}
              {s.cri.loja.filter((z) => hit(q, z[0], z[1])).map((z) => L(z[0], z[1], z[2] ?? 0))}
            </div>
          ) : (
            <div className="mt-3">
              {t === 'Armas' && ARMAS.map(arm)}
              {b?.[2].map((z) => L(z[0], z[3], z[1], z[2]))}
              {t === 'Navio' && (
                <>
                  <h3 className="sth">Cascos</h3>
                  {NAVS.map((n) => (
                    <div key={n.k} className="lja">
                      <span>
                        <b>{n.n}</b>
                        <small>
                          {n.pv} PV, CR {n.cr}, {n.can} {n.can > 1 ? 'canhões' : 'canhão'}, de{' '}
                          {n.min} a {n.max} pessoas, {n.no} nós, {n.com} cômodos
                        </small>
                      </span>
                      <b>{bl(n.p)}</b>
                    </div>
                  ))}
                  <h3 className="sth mt-4">Cômodos</h3>
                  {COMS.map((c) => (
                    <div key={c[0]} className="lja">
                      <span>
                        <b>{c[0]}</b>
                        <small>
                          {c[3]}. Mantém por {bl(c[2])} por semana
                        </small>
                      </span>
                      <b>{bl(c[1])}</b>
                    </div>
                  ))}
                  <h3 className="sth mt-4">Madeiras</h3>
                  {MADS.map((m) => (
                    <p key={m[0]} className="tl">
                      <b>{m[0]}.</b> CR {m[1]}, tira {m[2]} de cada dano.
                    </p>
                  ))}
                  <button className="b mt-3" onClick={() => go('navio')}>
                    Ir para o navio
                  </button>
                </>
              )}
              {t === 'Forja' && (
                <>
                  <p className="mb-2">
                    O que um cientista consegue fazer com Manipular Criação. O preço é o do
                    material.
                  </p>
                  <div className="tbs">
                    <table>
                      <thead>
                        <tr>
                          <th>Peça</th>
                          <th>Material</th>
                          <th>CD</th>
                          <th>Nota</th>
                        </tr>
                      </thead>
                      <tbody>
                        {FORJA.map((f) => (
                          <tr key={f[0]}>
                            <th>{f[0]}</th>
                            <td>{bl(f[1])}</td>
                            <td>{f[2]}</td>
                            <td className="lg">{f[3] ?? ''}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
              {t === 'Treinos' && (
                <>
                  <p className="mb-2">
                    Treino custa dias e XP. Tutor pago cobra perto de ฿ 30.000 por dia.
                  </p>
                  <div className="tbs">
                    <table>
                      <thead>
                        <tr>
                          <th>Treino</th>
                          <th>Tipo</th>
                          <th>Dias</th>
                          <th>XP</th>
                          <th>Tutor</th>
                          <th>Pede</th>
                        </tr>
                      </thead>
                      <tbody>
                        {TREI.map((z) => (
                          <tr key={z[0]} className={s.tre.includes(z[0]) ? 'on' : ''}>
                            <th>{z[0]}</th>
                            <td>{TRE2[z[0]]?.[0] === 'a' ? 'Arma' : 'Geral'}</td>
                            <td>{z[1]}</td>
                            <td>{pr(z[2])}</td>
                            <td>{z[3] ? 'Sim' : 'Não'}</td>
                            <td className="lg">{z[4]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button className="b mt-3" onClick={() => go('pessoa')}>
                    Ver o que cada um faz
                  </button>
                </>
              )}
              {t === 'Ofícios' && (
                <div className="tbs">
                  <table>
                    <thead>
                      <tr>
                        <th>Grau</th>
                        <th>Com livro</th>
                        <th>Com tutor</th>
                        <th>Preço do livro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TEMPO.map((z) => (
                        <tr key={z[0]}>
                          <th>{z[0]}</th>
                          <td>{z[1]}</td>
                          <td>{z[2]}</td>
                          <td>{bl(z[3])}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {t === 'Meus itens' && (
                <>
                  {s.cri.loja.map((z) =>
                    L(z[0], z[1], z[2] ?? 0, '', undefined, () => open(<Item era={z[0]} />)),
                  )}
                  {!s.cri.loja.length && (
                    <p className="vaz">Nada ainda. Crie um item, e ele fica à venda aqui.</p>
                  )}
                  <button className="b mt-3" onClick={() => open(<Item />)}>
                    Criar um item
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </Pn>
  );
}
