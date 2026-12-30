/* Pirata ou Marinha: recompensa, bandeira, patente, missões e o navio. */
import { useState } from 'react';
import { COMS, FAMA, FEITOS, FMAR, FUNCS, MADS, MERS, NAVS, PATS, UNID } from './dados';
import {
  D,
  bl,
  fama,
  log,
  nav,
  patente,
  pats,
  podeSubir,
  prox,
  uid,
  vira,
  type Pat,
  type S,
} from './calc';
import { Divisa, JRN, Navio } from './arte';
import { Band, Simb } from './simb';
import { Tg, Esc, Fd, IB, Ic, Info, Ln, Mod, Pn, Ps, Tx, useApp } from './ui';
import { Dds } from './Jogo';
import { PnT } from './Pessoa';
import { askConfirm } from './askDialog';
import { som } from './som';
const mi = (n: number) =>
  Math.abs(n) >= 1e9
    ? `${(n / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} bi`
    : Math.abs(n) >= 1e6
      ? `${(n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`
      : `${Math.round(n / 1000)} mil`;
export const Casa = () => (
  <span className="csa" title="Não está no livro">
    Regra da casa
  </span>
);
export function Trocar() {
  const { s, up, close, tela } = useApp(),
    m = s.lado === 'm';
  return (
    <Mod
      t={m ? 'Desertar' : 'Vestir o uniforme'}
      w={560}
      foot={
        <button
          className="b p gr"
          onClick={() => {
            up('lado', (x) => {
              const y = vira(x),
                d = x.lado === 'm' ? 'quartel' : 'mar';
              return x.tema.k === d
                ? { ...y, tema: { ...y.tema, k: x.lado === 'm' ? 'mar' : 'quartel' } }
                : y;
            });
            close();
            tela(
              m
                ? { t: 'Desertor', x: 'O cartaz sai amanhã no jornal', c: 'ruim', i: 'pirate-hat' }
                : { t: 'Bem-vindo à Marinha', x: 'Engraxe esses sapatos', c: 'ok', i: 'anchor' },
            );
          }}
        >
          {m ? 'Rasgar o uniforme' : 'Bater continência'}
        </button>
      }
    >
      <div className="txt">
        {m ? (
          <>
            <p className="lead">Você larga a Marinha como {patente(s).n}.</p>
            <p>
              A sua ficha vira a de um pirata. A recompensa nasce pela patente: quanto mais alto
              você estava, mais eles querem você de volta. Méritos e patente ficam guardados, caso
              um dia volte.
            </p>
          </>
        ) : (
          <>
            <p className="lead">Um pirata do lado da lei.</p>
            <p>
              A sua ficha vira a de um marinheiro. A recompensa fica congelada, e a bandeira,
              guardada. Serve para agente infiltrado, para arrependido e para quem teve sorte.
            </p>
          </>
        )}
        <Casa />
      </div>
    </Mod>
  );
}
function Bandeira() {
  const { s, up } = useApp(),
    j = s.jr,
    m = (o: Partial<S['jr']>) => up('campo bandeira', (x) => ({ ...x, jr: { ...x.jr, ...o } })),
    L = (k: 'cr' | 'os' | 'ad' | 'ol', n: string) => (
      <Esc
        l={n}
        o={JRN[k].map((q, i) => [i, q] as [number, string])}
        v={j[k]}
        on={(v) => m({ [k]: v })}
      />
    );
  return (
    <Mod t="A bandeira" w={820}>
      <div className="bde">
        <div className="bdf">
          <div className="pano">
            <Band j={j} s={300} />
          </div>
          <div className="lin centro">
            <label className="crx">
              <input type="color" value={j.f} onChange={(e) => m({ f: e.target.value })} />
              Pano
            </label>
            <label className="crx">
              <input type="color" value={j.c} onChange={(e) => m({ c: e.target.value })} />
              Osso
            </label>
            <button
              className="b p"
              onClick={() => m({ cr: D(6) - 1, os: D(6) - 1, ad: D(8) - 1, ol: D(6) - 1 })}
            >
              Sortear
            </button>
          </div>
        </div>
        <div className="grid gap-4 cnt">
          {L('cr', 'Caveira')}
          {L('ol', 'Olhos')}
          {L('ad', 'Enfeite')}
          {L('os', 'Atrás')}
        </div>
      </div>
    </Mod>
  );
}
function Subiu() {
  const { s, up, close, tela } = useApp(),
    [n, setN] = useState(''),
    [v, setV] = useState(5e6),
    som1 = (nm: string, q: number) => {
      up('recompensa', (x) =>
        log(
          { ...x, rec: Math.max(0, x.rec + q), fei: [{ id: uid(), n: nm, v: q }, ...x.fei] },
          'Recompensa',
          nm,
          `+${mi(q)}`,
          'c',
        ),
      );
      som('cl');
      close();
      tela({ t: bl(s.rec + q), x: nm, c: 'ouro', i: 'wanted-reward' });
    };
  return (
    <Mod t="Cartaz novo" w={620}>
      <div className="grid gap-5">
        <p>
          O que foi que você aprontou? <Casa />
        </p>
        <div className="cnl">
          {FEITOS.map(([f, q]) => (
            <button key={f} onClick={() => som1(f, q)}>
              <b>{f}</b>
              <small>+฿ {mi(q)}</small>
            </button>
          ))}
        </div>
        <div className="grid gap-3">
          <Fd l="Ou conte você">
            <Tx v={n} on={setN} placeholder="Roubou o jantar de um almirante" />
          </Fd>
          <div className="lin">
            {[1e6, 5e6, 10e6, 50e6, 100e6, 500e6].map((q) => (
              <button key={q} className={`b s${v === q ? ' sel' : ''}`} onClick={() => setV(q)}>
                +{mi(q)}
              </button>
            ))}
          </div>
          <button className="b p jsf" onClick={() => som1(n || 'Coisa grande', v)}>
            Pregar o cartaz
          </button>
        </div>
      </div>
    </Mod>
  );
}
export function Lado() {
  const { s } = useApp();
  return s.lado === 'm' ? <Carreira /> : <Bando />;
}
function Pas() {
  const { s, open } = useApp();
  return (
    <Pn
      t="Os dois lados"
      end={
        <button className="b s" onClick={() => open(<Trocar />)}>
          {s.lado === 'm' ? 'Desertar' : 'Entrar para a Marinha'}
        </button>
      }
    >
      {s.pas.length ? (
        <ul className="hst">
          {s.pas.map((p, i) => (
            <li key={i}>
              <time>{new Date(p.h).toLocaleDateString('pt-BR')}</time>
              <span>
                <b>{p.x}</b>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="vaz">
          {s.lado === 'm' ? 'Ficha limpa. Por enquanto.' : 'Nunca vestiu uniforme.'}
        </p>
      )}
    </Pn>
  );
}
function Bando() {
  const { s, up, open } = useApp(),
    f = fama(s.rec),
    p = prox(s.rec),
    a = f[0],
    q = p ? Math.min(1, (s.rec - a) / (p[0] - a)) : 1;
  return (
    <>
      <section className="bnd">
        <button className="pano" onClick={() => open(<Bandeira />)} aria-label="Mudar a bandeira">
          <Band j={s.jr} s={240} />
        </button>
        <div>
          <Tx
            className="tgr"
            aria-label="Nome do bando"
            placeholder="Nome do bando"
            v={s.band}
            on={(v) => up('campo bando', (x) => ({ ...x, band: v }))}
          />
          <Fd l="Sua função">
            <Tx v={s.fun} list="funs" on={(v) => up('campo funcao', (x) => ({ ...x, fun: v }))} />
          </Fd>
          <datalist id="funs">
            {FUNCS.map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
          {s.fun === 'Capitão' && (
            <p className="di mt-2">
              Capitão refaz 2 jogadas por dia e, uma vez por semana, dá uma ordem que vale vantagem
              por 1 minuto.
            </p>
          )}
          {s.fun === 'Imediato' && (
            <p className="di mt-2">Sem o capitão, você refaz 1 jogada por dia no lugar dele.</p>
          )}
          <div className="lin mt-3">
            <button className="b" onClick={() => open(<Bandeira />)}>
              Mudar a bandeira
            </button>
          </div>
        </div>
      </section>
      <section className="rcp">
        <small>Recompensa</small>
        <b>{bl(s.rec)}</b>
        <div className="rcb">
          <i style={{ width: `${q * 100}%` }} />
        </div>
        {p && (
          <p>
            Faltam {bl(p[0] - s.rec)} para: {p[1]}
          </p>
        )}
        <div className="lin centro">
          <button className="b p gr" onClick={() => open(<Subiu />)}>
            <Ic n="wanted-reward" s={26} />
            Subir a recompensa
          </button>
          <IB n="lapis" t="Escrever o valor" on={() => open(<Valor />)} />
        </div>
      </section>
      <div className="g2">
        <Pn
          t="O que a fama abre"
          i={() =>
            open(
              <Info t="Recompensa">
                <p>
                  Página 274. A recompensa do capitão decide o respeito, o acesso ao Mercado Negro e
                  a força de quem quer entrar no bando.
                </p>
              </Info>,
            )
          }
        >
          <ul className="esc">
            {FAMA.slice(1).map(([v, r, m, n]) => (
              <li key={v} className={s.rec >= v ? 'on' : ''}>
                <b>฿ {mi(v)}</b>
                <span>
                  {r}
                  <small>
                    Mercado Negro: {m}. Tripulação ND {n}
                  </small>
                </span>
              </li>
            ))}
          </ul>
          <Esc
            l="Título"
            o={
              [
                ['', 'Nenhum'],
                ['Supernova', 'Supernova'],
                ['Shichibukai', 'Shichibukai'],
                ['Yonkou', 'Yonkou'],
              ] as [string, string][]
            }
            v={s.tit}
            on={(tit) => up('título', (x) => ({ ...x, tit }))}
          />
          {s.tit && (
            <p className="di mt-2">
              {
                {
                  Supernova: 'Vantagem em resistências de Espírito. Tripulação +1 ND.',
                  Shichibukai:
                    'Crimes perdoados e recompensa congelada. Um décimo do saque vai para o Governo. Tripulação +2 ND.',
                  Yonkou: 'Seu território, suas regras. Tripulação +3 ND.',
                }[s.tit]
              }
            </p>
          )}
        </Pn>
        <div className="grid gap-6">
          <Pn t="Por que te procuram">
            {s.fei.length ? (
              <ul className="hst">
                {s.fei.map((x) => (
                  <li key={x.id}>
                    <span>
                      <b>{x.n}</b>
                    </span>
                    <em>+{mi(x.v)}</em>
                    <IB
                      n="x"
                      t={`Apagar ${x.n}`}
                      s={16}
                      on={() =>
                        up('feito', (z) => ({ ...z, fei: z.fei.filter((y) => y.id !== x.id) }))
                      }
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="vaz">Ninguém sabe seu nome. Ainda.</p>
            )}
          </Pn>
          <Pas />
        </div>
      </div>
    </>
  );
}
function Valor() {
  const { s, up, close } = useApp(),
    [v, setV] = useState(String(s.rec));
  return (
    <Mod
      t="Recompensa"
      w={420}
      foot={
        <button
          className="b p"
          onClick={() => {
            up('recompensa', (x) => ({
              ...x,
              rec: Math.max(0, Math.min(9e12, parseInt(v.replace(/\D/g, '')) || 0)),
            }));
            close();
          }}
        >
          Guardar
        </button>
      }
    >
      <Fd l="Valor em Bellys">
        <Tx v={v} on={setV} />
      </Fd>
    </Mod>
  );
}
/** A tabela de patentes, para trocar pela do mestre. */
function Patentes() {
  const { s, up, toast } = useApp(),
    [ed, setEd] = useState(false),
    [tx, setTx] = useState(''),
    P = pats(s),
    m = (f: (l: Pat[]) => Pat[]) =>
      up('campo patentes', (x) => ({ ...x, pts: f(pats(x).map((q) => ({ ...q }))) })),
    M = (i: number, o: Partial<Pat>) => m((l) => l.map((q, j) => (j === i ? { ...q, ...o } : q))),
    nu = (v: string) => Math.max(0, +v.replace(/[^\d-]/g, '') || 0);
  const cola = () => {
    const l = tx
      .split('\n')
      .map((r) => r.split(/\t|;|\|/).map((c) => c.trim()))
      .filter((r) => r[0])
      .map((r): Pat => ({
        n: r[0],
        mer: nu(r[1] ?? ''),
        nv: Math.max(1, Math.min(20, nu(r[2] ?? '') || 1)),
        hom: r[3] ?? '',
        sol: nu(r[4] ?? ''),
        x: r[5] ?? '',
      }));
    if (l.length < 2) {
      toast('Preciso de pelo menos duas linhas.');
      return;
    }
    up('patentes', (x) => ({ ...x, pts: l, pat: Math.min(x.pat, l.length - 1) }));
    setTx('');
    toast(`${l.length} patentes na tabela`);
  };
  return (
    <Mod
      t="Tabela de patentes"
      w={980}
      foot={
        <>
          {s.pts.length > 0 && (
            <button
              className="b"
              onClick={() =>
                up('patentes', (x) => ({ ...x, pts: [], pat: Math.min(x.pat, PATS.length - 1) }))
              }
            >
              Voltar para a que veio
            </button>
          )}
          <button className="b p gr" onClick={() => setEd(!ed)}>
            {ed ? 'Pronto' : 'Editar'}
          </button>
        </>
      }
    >
      <p className="mb-3">
        Os méritos somam: quem chega a 22 já tem o que precisa para Sargento. O soldo é sugestão da
        ficha, o resto é a tabela do mestre. Dá para mudar qualquer linha ou colar outra tabela.
      </p>
      {ed ? (
        <div className="grid gap-3">
          {P.map((q, i) => (
            <div key={i} className="ptl">
              <Fd l="Patente">
                <Tx v={q.n} on={(n) => M(i, { n })} />
              </Fd>
              <Fd l="Méritos">
                <input
                  type="number"
                  value={q.mer}
                  onChange={(e) => M(i, { mer: +e.target.value || 0 })}
                />
              </Fd>
              <Fd l="Nível">
                <input
                  type="number"
                  value={q.nv}
                  onChange={(e) => M(i, { nv: Math.max(1, Math.min(20, +e.target.value || 1)) })}
                />
              </Fd>
              <Fd l="Comanda">
                <Tx v={q.hom} on={(hom) => M(i, { hom })} />
              </Fd>
              <Fd l="Soldo">
                <input
                  type="number"
                  value={q.sol}
                  onChange={(e) => M(i, { sol: Math.max(0, +e.target.value || 0) })}
                />
              </Fd>
              <Fd l="O que pode">
                <Tx v={q.x} on={(x) => M(i, { x })} />
              </Fd>
              <IB
                n="x"
                t={`Apagar ${q.n}`}
                d={P.length < 3}
                on={() => {
                  m((l) => l.filter((_, j) => j !== i));
                  up('patentes', (x) => ({ ...x, pat: Math.min(x.pat, pats(x).length - 1) }));
                }}
              />
            </div>
          ))}
          <button
            className="b jsf"
            onClick={() =>
              m((l) => [
                ...l,
                {
                  n: 'Patente nova',
                  mer: (l[l.length - 1]?.mer ?? 0) + 20,
                  nv: 20,
                  x: '',
                  hom: '',
                  sol: 0,
                },
              ])
            }
          >
            Mais uma patente
          </button>
        </div>
      ) : (
        <div className="tbs">
          <table>
            <thead>
              <tr>
                <th>Patente</th>
                <th>Méritos</th>
                <th>Nível</th>
                <th>Comanda</th>
                <th>Soldo</th>
                <th>O que pode</th>
              </tr>
            </thead>
            <tbody>
              {P.map((q, i) => (
                <tr key={i} className={i === s.pat ? 'on' : ''}>
                  <th>{q.n}</th>
                  <td>{q.mer}</td>
                  <td>{q.nv}</td>
                  <td>{q.hom}</td>
                  <td>{bl(q.sol)}</td>
                  <td className="lg">{q.x}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <details className="dts mt-4">
        <summary>Colar a tabela do mestre</summary>
        <p className="mt-2">
          Uma patente por linha, nesta ordem: nome; méritos; nível; quem comanda; soldo; o que pode.
          Copiar de uma planilha também funciona.
        </p>
        <Tx
          area
          rows={6}
          className="mt-2"
          aria-label="Tabela"
          placeholder={
            'Recruta; 0; 1; Ninguém; 20000; Lava o convés\nSoldado; 5; 2; Ninguém; 40000; Anda armado'
          }
          v={tx}
          on={setTx}
        />
        <button className="b p mt-2" onClick={cola}>
          Usar esta tabela
        </button>
      </details>
    </Mod>
  );
}
/** As três regras para subir de patente. */
function Promo() {
  const { s, up, tela, close } = useApp(),
    n = podeSubir(s),
    [c, setC] = useState(false),
    [a, setA] = useState(false);
  if (!n) return null;
  return (
    <Mod
      t={`Promoção a ${n.n}`}
      w={560}
      foot={
        <>
          <button className="b" onClick={close}>
            Adiar
          </button>
          <button
            className="b p gr"
            disabled={!c || !a}
            onClick={() => {
              up('patente', (x) => log({ ...x, pat: x.pat + 1 }, 'Promoção', n.n, '', 'c'));
              som('cl');
              close();
              tela({ t: n.n, x: n.x, c: 'ouro', i: 'rank-3' });
            }}
          >
            Receber a promoção
          </button>
        </>
      }
    >
      <div className="grid gap-3">
        <p className="lead">{n.x}.</p>
        <Tg l="Méritos suficientes" x={`${s.mer} de ${n.mer}`} v on={() => {}} />
        <Tg
          l="Conduta aceitável"
          x="Sem insubordinação, corrupção ou missão abandonada"
          v={c}
          on={setC}
        />
        <Tg l="Um superior autorizou" x={s.sup || 'O mestre decide quem assina'} v={a} on={setA} />
      </div>
    </Mod>
  );
}
function Carreira() {
  const { s, up, open } = useApp(),
    P = pats(s),
    p = patente(s),
    n = P[s.pat + 1],
    ok = podeSubir(s),
    mer = (nm: string, v: number) =>
      up('mérito', (x) =>
        log({ ...x, mer: x.mer + v }, nm, 'Mérito', v > 0 ? `+${v}` : String(v), v > 0 ? 's' : 'f'),
      ),
    [ms, setMs] = useState('');
  return (
    <>
      <section className="crr">
        <div className="cdv">
          <Divisa p={Math.min(17, s.pat)} s={190} />
          <Simb k="m" l="Marinha" h={92} cor="var(--fp)">
            {null}
          </Simb>
        </div>
        <div>
          <small>Patente</small>
          <h1>{p.n}</h1>
          <p>{p.x}.</p>
          <div className="lin">
            {p.hom && <span className="chp">Comanda: {p.hom}</span>}
            {p.sol > 0 && <span className="chp">Soldo: {bl(p.sol)} por mês</span>}
          </div>
          <div className="rcb">
            <i
              style={{
                width: `${n ? Math.min(100, Math.max(0, ((s.mer - p.mer) / Math.max(1, n.mer - p.mer)) * 100)) : 100}%`,
              }}
            />
          </div>
          {s.mer >= 0 && n ? (
            <p>
              {s.mer} de {n.mer} méritos para {n.n}
              {s.nv < n.nv && `. Precisa do nível ${n.nv}`}.
            </p>
          ) : (
            <p>Este é o topo da tabela.</p>
          )}
          <div className="lin">
            {ok && (
              <button className="b p gr" onClick={() => open(<Promo />)}>
                Pedir a promoção
              </button>
            )}
            {s.pat > 0 && (
              <button
                className="lk"
                onClick={async () => {
                  if (
                    await askConfirm({
                      title: 'Rebaixar?',
                      message: `Volta para ${P[s.pat - 1].n}.`,
                      confirmLabel: 'Rebaixar',
                    })
                  )
                    up('patente', (x) =>
                      log({ ...x, pat: x.pat - 1 }, 'Rebaixado', P[x.pat - 1].n, '', 'd'),
                    );
                }}
              >
                Rebaixar
              </button>
            )}
            {!ok && n && (
              <button
                className="lk"
                onClick={() =>
                  up('patente', (x) =>
                    log({ ...x, pat: x.pat + 1 }, 'Promoção em campo', n.n, '', 'c'),
                  )
                }
              >
                O mestre promoveu
              </button>
            )}
            <button
              className="b"
              onClick={() =>
                up('soldo', (x) => log({ ...x, ber: x.ber + p.sol }, 'Soldo', p.n, bl(p.sol), 's'))
              }
            >
              Receber o soldo
            </button>
            <button className="b" onClick={() => open(<Patentes />)}>
              Tabela de patentes
            </button>
          </div>
        </div>
      </section>
      <div className="g2">
        <Pn t="Missões">
          <form
            className="lin nw mb-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!ms.trim()) return;
              up('missão', (x) => ({
                ...x,
                mis: [{ id: uid(), n: ms.trim(), ok: false, m: 3 }, ...x.mis],
              }));
              setMs('');
            }}
          >
            <Tx aria-label="Missão" placeholder="Escoltar o navio do rei" v={ms} on={setMs} />
            <button className="b p">Anotar</button>
          </form>
          <ul className="hst">
            {s.mis.map((x) => (
              <li key={x.id} className={x.ok ? 'fei' : ''}>
                <button
                  className={`ck${x.ok ? ' on' : ''}`}
                  aria-pressed={x.ok}
                  aria-label={`Concluir ${x.n}`}
                  onClick={() =>
                    up('missão', (z) =>
                      log(
                        {
                          ...z,
                          mer: z.mer + (x.ok ? -x.m : x.m),
                          mis: z.mis.map((y) => (y.id === x.id ? { ...y, ok: !y.ok } : y)),
                        },
                        x.n,
                        x.ok ? 'Reaberta' : 'Missão cumprida',
                        x.ok ? `−${x.m}` : `+${x.m}`,
                        's',
                      ),
                    )
                  }
                >
                  {x.ok && <Ln n="ok" s={18} />}
                </button>
                <span>
                  <b>{x.n}</b>
                </span>
                <Ps
                  h
                  l="Méritos"
                  v={x.m}
                  a={0}
                  b={20}
                  on={(m) =>
                    !x.ok &&
                    up('campo missão', (z) => ({
                      ...z,
                      mis: z.mis.map((y) => (y.id === x.id ? { ...y, m } : y)),
                    }))
                  }
                />
                <IB
                  n="x"
                  t={`Apagar ${x.n}`}
                  s={16}
                  on={() =>
                    up('missão', (z) => ({ ...z, mis: z.mis.filter((y) => y.id !== x.id) }))
                  }
                />
              </li>
            ))}
          </ul>
          {!s.mis.length && <p className="vaz">Sem ordens. Aproveite.</p>}
        </Pn>
        <Pn t="Mérito rápido" end={<b className="nmb">{s.mer}</b>}>
          <p className="di mb-3">
            Mérito não é XP: um conta a carreira, o outro conta o combate. O mesmo feito não vale
            duas vezes.
          </p>
          <div className="lin">
            {MERS.map(([x, v]) => (
              <button key={x} className="b s" onClick={() => mer(x, v)}>
                {x}{' '}
                <b>
                  {v > 0 ? '+' : '−'}
                  {Math.abs(v)}
                </b>
              </button>
            ))}
          </div>
          <div className="mt-3">
            <Ps
              l="Corrigir o total"
              v={s.mer}
              a={-99}
              b={9999}
              on={(v) => up('campo mérito', (x) => ({ ...x, mer: v }))}
            />
          </div>
        </Pn>
      </div>
      <div className="g2">
        <Pn t="Serviço">
          <div className="grid gap-4">
            <Fd l="Unidade">
              <Tx v={s.uni} list="unis" on={(v) => up('campo uni', (x) => ({ ...x, uni: v }))} />
            </Fd>
            <datalist id="unis">
              {UNID.map((x) => (
                <option key={x} value={x} />
              ))}
            </datalist>
            <Fd l="Função">
              <Tx v={s.fun} list="fmar" on={(v) => up('campo funcao', (x) => ({ ...x, fun: v }))} />
            </Fd>
            <datalist id="fmar">
              {FMAR.map((x) => (
                <option key={x} value={x} />
              ))}
            </datalist>
            <Fd l="Quem manda em você">
              <Tx v={s.sup} on={(v) => up('campo sup', (x) => ({ ...x, sup: v }))} />
            </Fd>
          </div>
        </Pn>
        <PnT k="jus" />
      </div>
      <Pas />
    </>
  );
}
/* ---------- navio ---------- */
export function Embarcacao() {
  const { s, up, open } = useApp(),
    n = s.nav,
    N = nav(s),
    m = s.lado === 'm',
    md2 = MADS.find((q) => q[0] === n.mad) ?? MADS[0],
    M = (o: Partial<S['nav']>, l = 'campo navio') =>
      up(l, (x) => ({ ...x, nav: { ...x.nav, ...o } })),
    [d, setD] = useState(''),
    [tr, setTr] = useState(''),
    [tir, setTir] = useState<{ v: number; g: number; t: number } | null>(null),
    gasto = n.com.reduce((a, c) => a + (COMS.find((q) => q[0] === c)?.[2] ?? 0), 0);
  if (!n.tem)
    return (
      <section className="nvz">
        <svg viewBox="0 0 640 400" aria-hidden="true">
          <Navio
            x={320}
            y={270}
            s={1}
            m={m}
            v="var(--pb)"
            v2="var(--f)"
            cs={m ? '#dfe8ee' : '#b5713a'}
            ln="var(--ln)"
          />
        </svg>
        <div>
          <h1 className="tth g">Navio</h1>
          <p>
            {m ? 'A Marinha empresta. Devolva inteiro.' : 'Um bando sem navio é só gente na praia.'}
          </p>
          <div className="cnl um">
            {NAVS.map((q) => (
              <button
                key={q.k}
                onClick={() => M({ tem: true, k: q.k, pv: q.pv, mad: q.mad }, 'navio')}
              >
                <b>{q.n}</b>
                <small>
                  {q.pv} PV, CR {q.cr}, até {q.max} pessoas, {q.can}{' '}
                  {q.can > 1 ? 'canhões' : 'canhão'}. {bl(q.p)}
                </small>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  const cr = md2[1],
    br = md2[2],
    dn = Math.max(0, (parseInt(d) || 0) - br),
    pc = n.pv / N.pv,
    est =
      pc <= 0
        ? 'No fundo do mar'
        : pc <= 0.24
          ? 'Irreparável'
          : pc <= 0.5
            ? 'Muito danificado'
            : pc <= 0.8
              ? 'Danificado'
              : pc < 1
                ? 'Com arranhões'
                : 'Inteiro';
  return (
    <>
      <section className="nvi">
        <svg viewBox="0 0 640 400" aria-hidden="true" className={pc <= 0.5 ? 'tb' : ''}>
          <Navio
            x={320}
            y={270}
            s={1}
            m={m}
            v="var(--pb)"
            v2="var(--f)"
            cs={m ? '#dfe8ee' : '#b5713a'}
            ln="var(--ln)"
          />
        </svg>
        <div>
          <Tx
            className="tgr"
            aria-label="Nome do navio"
            placeholder="Nome do navio"
            v={n.n}
            on={(v) => M({ n: v })}
          />
          <p className="di">
            {N.n}, de {n.mad.toLowerCase()}. {est}.
          </p>
          <div className={`csc${pc <= 0.25 ? ' bx' : ''}`}>
            <i style={{ width: `${pc * 100}%` }} />
            <b>
              {n.pv} de {N.pv}
            </b>
          </div>
          <form
            className="lin nw"
            onSubmit={(e) => {
              e.preventDefault();
              if (!parseInt(d)) return;
              up('navio', (x) =>
                log(
                  { ...x, nav: { ...x.nav, pv: Math.max(0, x.nav.pv - dn) } },
                  'Dano no navio',
                  `${d} menos ${br} do casco`,
                  `−${dn}`,
                  'f',
                ),
              );
              setD('');
              som('ruim');
            }}
          >
            <Tx aria-label="Dano" placeholder="Dano recebido" v={d} on={setD} />
            <button className="b per">Levar {d ? dn : ''}</button>
            <button
              type="button"
              className="b"
              onClick={() => {
                const v = parseInt(d) || 25;
                M({ pv: Math.min(N.pv, n.pv + v) }, 'conserto');
                setD('');
              }}
            >
              Consertar
            </button>
          </form>
          <div className="nms">
            <span>
              <b>{cr}</b>CR
            </span>
            <span>
              <b>{br}</b>Tira do dano
            </span>
            <span>
              <b>{N.no}</b>nós
            </span>
            <span>
              <b>{N.mv} m</b>por turno
            </span>
            <span>
              <b>{N.min}</b>mínimo a bordo
            </span>
            <span>
              <b>{N.can}</b>
              {N.can > 1 ? 'canhões' : 'canhão'}
            </span>
          </div>
        </div>
      </section>
      <div className="g2">
        <Pn
          t="Canhões"
          i={() =>
            open(
              <Info t="Batalha no mar">
                <p>
                  Página 288. O navio entra na iniciativa com o Espírito do capitão. Por turno, ele
                  anda, ataca e manobra. Cada canhão precisa de um homem das armas e, para não ter
                  desvantagem, de um rapaz da pólvora.
                </p>
                <p>Bater acima de 16 nós causa de 5d10 no pequeno a 30d10 no colossal.</p>
              </Info>,
            )
          }
        >
          <p>
            Canhão {N.cn}: +{N.ca} para acertar, {N.al} m. Bola de chumbo causa 3d10. Homem das
            armas soma 2.
          </p>
          {tir && (
            <div className="rsl">
              <Dds l={[{ n: 20, v: tir.v }]} g={tir.g} v={s.dk.vel} s={92} />
              <p className="gd2">
                <b>{tir.t}</b> para acertar
              </p>
            </div>
          )}
          <div className="lin mt-3">
            <button
              className="b p"
              onClick={() => {
                const v = D(20);
                som('dado');
                setTir((x) => ({ v, g: (x?.g ?? 0) + 1, t: v + N.ca }));
                up('canhão', (x) => log(x, 'Canhão', x.nav.n || N.n, String(v + N.ca)));
              }}
            >
              Fogo!
            </button>
            <button
              className="b"
              onClick={() => {
                const l = [D(10), D(10), D(10)];
                som('dado');
                up('canhão', (x) =>
                  log(x, 'Dano do canhão', l.join(' + '), String(l.reduce((a, b) => a + b, 0))),
                );
                setTir(null);
                open(
                  <Mod t="Dano" w={420}>
                    <div className="rsl">
                      <Dds l={l.map((v) => ({ n: 10, v }))} g={1} v={1} s={92} />
                      <p className="gd2">
                        <b>{l.reduce((a, b) => a + b, 0)}</b> de dano
                      </p>
                    </div>
                  </Mod>,
                );
              }}
            >
              Rolar 3d10
            </button>
          </div>
        </Pn>
        <Pn t="Cofre" end={<b className="nmb">{bl(n.cof)}</b>}>
          <Cofre />
        </Pn>
      </div>
      <Pn
        t="Cômodos"
        end={
          <span className="chp">
            {n.com.length} de {N.com}
            {gasto > 0 && `. ${bl(gasto)} por semana`}
          </span>
        }
      >
        <div className="cmd">
          {COMS.map(([c, p, w, x, i]) => {
            const on = n.com.includes(c);
            return (
              <button
                key={c}
                className={on ? 'on' : ''}
                aria-pressed={on}
                onClick={() =>
                  M({ com: on ? n.com.filter((q) => q !== c) : [...n.com, c] }, 'cômodo')
                }
              >
                <Ic n={i} s={36} />
                <b>{c}</b>
                <small>{x}</small>
                <small className="di">
                  {bl(p)}, {bl(w)} por semana
                </small>
              </button>
            );
          })}
        </div>
      </Pn>
      <div className="g2">
        <Pn
          t="A bordo"
          end={
            <span className="chp">
              {n.tri.length}
              {n.tri.length < N.min ? `, faltam ${N.min - n.tri.length} para navegar` : ''}
            </span>
          }
        >
          <form
            className="lin nw mb-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!tr.trim()) return;
              M({ tri: [...n.tri, { id: uid(), n: tr.trim(), f: '' }] }, 'tripulação');
              setTr('');
            }}
          >
            <Tx aria-label="Nome" placeholder="Quem subiu a bordo" v={tr} on={setTr} />
            <button className="b p">Embarcar</button>
          </form>
          <datalist id="tfun">
            {(m ? FMAR : FUNCS).map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
          <ul className="tri">
            {n.tri.map((t) => (
              <li key={t.id}>
                <Tx
                  aria-label="Nome"
                  v={t.n}
                  on={(v) => M({ tri: n.tri.map((q) => (q.id === t.id ? { ...q, n: v } : q)) })}
                />
                <Tx
                  aria-label="Função"
                  placeholder="Função"
                  list="tfun"
                  v={t.f}
                  on={(v) => M({ tri: n.tri.map((q) => (q.id === t.id ? { ...q, f: v } : q)) })}
                />
                <IB
                  n="x"
                  t={`Tirar ${t.n}`}
                  s={16}
                  on={() => M({ tri: n.tri.filter((q) => q.id !== t.id) }, 'tripulação')}
                />
              </li>
            ))}
          </ul>
        </Pn>
        <Pn
          t="Diário de bordo"
          end={
            <button
              className="lk"
              onClick={async () => {
                if (
                  await askConfirm({
                    title: 'Trocar de navio?',
                    message: 'Os cômodos e a tripulação ficam. Você escolhe outro casco.',
                    confirmLabel: 'Trocar',
                  })
                )
                  M({ tem: false }, 'navio');
              }}
            >
              Trocar de navio
            </button>
          }
        >
          <Esc
            l="Madeira"
            o={MADS.map((q) => [q[0], `${q[0]}, CR ${q[1]}`] as [string, string])}
            v={n.mad}
            on={(mad) => M({ mad }, 'madeira')}
          />
          <div className="mt-4">
            <Tx
              area
              rows={5}
              aria-label="Diário"
              placeholder="Rota, vento e o que o vigia viu"
              v={n.x}
              on={(x) => M({ x })}
            />
          </div>
        </Pn>
      </div>
    </>
  );
}
function Cofre() {
  const { s, up } = useApp(),
    [v, setV] = useState(''),
    q = parseInt(v.replace(/\D/g, '')) || 0,
    m = (k: number, n: string) => {
      if (!q) return;
      up('cofre', (x) =>
        log({ ...x, ber: x.ber - k * q, nav: { ...x.nav, cof: x.nav.cof + k * q } }, n, '', bl(q)),
      );
      setV('');
    };
  return (
    <>
      <p className="mb-2">No seu bolso: {bl(s.ber)}</p>
      <Tx aria-label="Valor" placeholder="Valor" v={v} on={setV} />
      <div className="lin mt-3">
        <button className="b p" onClick={() => m(1, 'Guardou no cofre')}>
          Guardar
        </button>
        <button className="b" onClick={() => m(-1, 'Pegou do cofre')}>
          Pegar
        </button>
        <button
          className="b"
          onClick={() => {
            if (!q) return;
            up('cofre', (x) =>
              log(
                { ...x, nav: { ...x.nav, cof: x.nav.cof + q } },
                'Saque',
                'Direto para o cofre',
                bl(q),
                's',
              ),
            );
            setV('');
          }}
        >
          Saque
        </button>
      </div>
    </>
  );
}
