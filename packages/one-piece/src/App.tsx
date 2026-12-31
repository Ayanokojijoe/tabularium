import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  bl,
  conserta,
  est,
  lerTm,
  patente,
  peM,
  puM,
  pvM,
  segue,
  sorteado,
  uid,
  vazia,
  vira,
  type S,
} from './calc';
import { Ctx, IB, Ic, Ln, Mod, type App as Ap, type Cfg, type Tela } from './ui';
import { Clima, Divisa, Fundo, Jolly } from './arte';
import { Simb, lerSb } from './simb';
import { Ficha, Foto } from './Ficha';
import { Golpes, Poderes } from './Poderes';
import { Embarcacao, Lado, Trocar } from './Lado';
import { Diario } from './Diario';
import { Pessoa, Sessao } from './Pessoa';
import { Banco } from './Banco';
import { Guia } from './Guia';
import { Descanso, Energia, Rolar, Vida, Xp } from './Jogo';
import { Dados, Regras, Tema, TemaCasa } from './Resto';
import { Retrato } from './Cartaz';
import { Mestre } from './Mestre';
import { MESA0, lerMesa, type Mesa } from './mesa';
import { acha, aplica } from './temas';
import { DialogHost, askConfirm } from './askDialog';
import { download, pick, slug } from './arq';
import { somLig, trocaSom } from './som';
const G = <T,>(k: string, d: T): T => {
    try {
      const r = localStorage.getItem(k);
      return r ? (JSON.parse(r) as T) : d;
    } catch {
      return d;
    }
  },
  W = (k: string, v: unknown) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  },
  le = (id: string): S | null => {
    try {
      return conserta(G('opr:f:' + id, null));
    } catch {
      return null;
    }
  };
interface Row {
  id: string;
  at: number;
}
const TABS: [string, string, string, string?][] = [
    ['ficha', 'Ficha', 'ship-wheel'],
    ['pessoa', 'Pessoa', 'person'],
    ['golpes', 'Golpes', 'crossed-swords'],
    ['poderes', 'Poderes', 'trophy'],
    ['bando', 'Bando', 'pirate-flag', 'Carreira'],
    ['navio', 'Navio', 'caravel'],
    ['diario', 'Diário', 'quill-ink'],
    ['banco', 'Banco', 'chest'],
    ['regras', 'Regras', 'evil-book'],
    ['dados', 'Dados', 'rolling-dices'],
    ['guia', 'Montar', 'person'],
  ],
  NAV = ['ficha', 'golpes', 'poderes', 'mais'],
  BR = TABS.slice(0, 9);
/** Quando a ficha mora dentro de outro app (Tabularium), é ele quem guarda e abre. */
export interface Emb {
  modo: 'ficha' | 'mestre' | 'mesa';
  s: S;
  rev: number;
  novo: boolean;
  gp: { id: string; s: S }[];
  chave: string;
  navio: boolean;
  guarda: (s: S) => void;
  abre: (id: string) => void;
  cria: (s: S) => void;
  fruta: (id: string, f: S['fru']) => void;
  irNavio: () => void;
}
export default function App({ emb }: { emb?: Emb }) {
  const naMesa = emb?.modo === 'mesa',
    KM = naMesa ? `opr:mesa:${emb.chave}` : 'opr:mesa';
  const [rows, setRows] = useState<Row[]>(() => {
      const r = G<unknown>('opr:lista', []);
      return Array.isArray(r) ? r.filter((x) => x && typeof x.id === 'string') : [];
    }),
    [id, setId] = useState<string | null>(emb && !naMesa ? 'fora' : null),
    [s, setS] = useState<S>(() => emb?.s ?? vazia()),
    [tab, setTab] = useState(emb?.novo ? 'guia' : 'ficha'),
    [modal, setModal] = useState<ReactNode>(null),
    [msg, setMsg] = useState(''),
    [cheio, setCh] = useState(false),
    [nh, setNh] = useState(0),
    [ms, setMs] = useState(naMesa),
    [mesa, setMesaS] = useState<Mesa>(() => lerMesa(G(KM, MESA0))),
    [tl, setTl] = useState<Tela | null>(null),
    [lig, setLig] = useState(somLig),
    [cfg, setCfgS] = useState<Cfg>(() => {
      const c = G<Partial<Cfg>>('opr:cfg', {});
      return {
        temas: Array.isArray(c?.temas)
          ? c.temas.map((q) => ({ n: String(q?.n ?? 'Tema').slice(0, 60), t: lerTm(q?.t) }))
          : [],
        casa: lerTm(c?.casa ?? (emb ? { k: 'madrugada' } : undefined)),
        sim: lerSb(c?.sim),
        cel: {
          leve: !!c?.cel?.leve,
          gr: !!c?.cel?.gr,
          vib: c?.cel?.vib !== false,
          acesa: !!c?.cel?.acesa,
        },
      };
    });
  const cur = useRef(s);
  cur.current = s;
  const hist = useRef<{ s: S; l: string; t: number }[]>([]),
    sujo = useRef(false),
    ultE = useRef(s),
    close = useCallback(() => setModal(null), []);
  const up = useCallback((l: string, f: (s: S) => S) => {
    const o = cur.current,
      n = f(o);
    if (n === o) return;
    const h = hist.current,
      u = h[h.length - 1],
      t = Date.now();
    if (u && l.startsWith('campo') && u.l === l && t - u.t < 1500) u.t = t;
    else h.push({ s: o, l, t });
    if (h.length > 60) h.shift();
    setNh(h.length);
    cur.current = n;
    sujo.current = true;
    setS(n);
  }, []);
  const grava = useCallback(() => {
    if (!id || !sujo.current) return;
    sujo.current = false;
    if (emb) {
      ultE.current = cur.current;
      emb.guarda(cur.current);
      return;
    }
    setCh(!W('opr:f:' + id, cur.current));
    setRows((r) => {
      const n = [{ id, at: Date.now() }, ...r.filter((x) => x.id !== id)];
      W('opr:lista', n);
      return n;
    });
  }, [id, emb]);
  const revE = useRef(emb?.rev);
  useEffect(() => {
    if (!emb || naMesa || revE.current === emb.rev) return;
    revE.current = emb.rev;
    hist.current = [];
    setNh(0);
    /* o que mudou aqui e ainda não foi guardado continua valendo */ const n = {
        ...emb.s,
      } as unknown as Record<string, unknown>,
      c = cur.current as unknown as Record<string, unknown>,
      u = ultE.current as unknown as Record<string, unknown>;
    if (sujo.current) for (const k of Object.keys(c)) if (k !== 'bx' && c[k] !== u[k]) n[k] = c[k];
    ultE.current = emb.s;
    cur.current = n as unknown as S;
    setS(cur.current);
  }, [emb, naMesa]);
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(grava, emb ? 40 : 350);
    return () => clearTimeout(t);
  }, [s, id, grava, emb]);
  useEffect(() => {
    const f = () => grava();
    addEventListener('pagehide', f);
    return () => removeEventListener('pagehide', f);
  }, [grava]);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), 3200);
    return () => clearTimeout(t);
  }, [msg]);
  useEffect(() => {
    try {
      if (id && !emb) sessionStorage.setItem('opr:ult', JSON.stringify([id, tab]));
    } catch {
      /**/
    }
  }, [id, tab]);
  useEffect(() => {
    if (emb) return;
    try {
      const [i, t] = JSON.parse(sessionStorage.getItem('opr:ult') ?? '[]');
      if (typeof i === 'string' && rows.some((r) => r.id === i)) {
        abre(i);
        setTl(null);
        if (TABS.some((q) => q[0] === t)) setTab(t);
      }
    } catch {
      /**/
    }
  }, []);
  const tm = id ? s.tema : cfg.casa,
    tb = acha(tm.k);
  const lado = id ? s.lado : 'p';
  useEffect(() => {
    aplica(tm, lado);
  }, [tm, lado]);
  useEffect(() => {
    const d = document.documentElement.dataset;
    d.leve = cfg.cel.leve ? '1' : '';
    d.gr = cfg.cel.gr ? '1' : '';
  }, [cfg.cel]);
  useEffect(() => {
    if (!cfg.cel.acesa) return;
    let w: { release: () => Promise<void> } | null = null,
      vivo = true;
    const pede = async () => {
      try {
        if (document.visibilityState === 'visible') {
          w =
            (await (
              navigator as unknown as {
                wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> };
              }
            ).wakeLock?.request('screen')) ?? null;
          if (!vivo) void w?.release();
        }
      } catch {
        /* aparelho não deixa */
      }
    };
    void pede();
    document.addEventListener('visibilitychange', pede);
    return () => {
      vivo = false;
      document.removeEventListener('visibilitychange', pede);
      void w?.release();
    };
  }, [cfg.cel.acesa]);
  const setCfg = useCallback(
      (f: (c: Cfg) => Cfg) =>
        setCfgS((x) => {
          const n = f(x);
          if (!W('opr:cfg', n)) {
            setCh(true);
            setMsg('A memória do navegador encheu. Essa mudança some quando fechar.');
          }
          return n;
        }),
      [],
    ),
    setMesa = useCallback(
      (f: (m: Mesa) => Mesa) =>
        setMesaS((x) => {
          const n = f(x);
          if (!W(KM, n)) setCh(true);
          return n;
        }),
      [KM],
    ),
    tela = useCallback((q: Tela) => {
      if (!cur.current.tema.st) setTl(q);
    }, []);
  useEffect(() => {
    if (!tl) return;
    const t = setTimeout(() => setTl(null), 2300);
    return () => clearTimeout(t);
  }, [tl]);
  const abre = (i: string, x?: S) => {
      const z = x ?? le(i);
      if (!z) {
        setMsg('Não consegui abrir essa ficha.');
        return;
      }
      hist.current = [];
      setNh(0);
      cur.current = z;
      setS(z);
      setId(i);
      setMs(false);
      setTab('ficha');
      setModal(null);
      scrollTo(0, 0);
      if (z.nome && !z.tema.st)
        setTl({
          t: z.nome,
          x: z.lado === 'm' ? z.epi || patente(z).n : z.epi || z.band || 'De volta ao mar',
          c: 'ini',
          i: est(z.est)?.i ?? 'pirate-flag',
        });
    },
    poe = (z: S) => {
      const i = uid();
      if (!W('opr:f:' + i, z)) setCh(true);
      setRows((r) => {
        const n = [{ id: i, at: Date.now() }, ...r];
        W('opr:lista', n);
        return n;
      });
      return i;
    },
    inicio = () => {
      grava();
      try {
        sessionStorage.removeItem('opr:ult');
      } catch {
        /**/
      }
      setId(null);
      setModal(null);
      scrollTo(0, 0);
    },
    vai = (t: string) => {
      setModal(null);
      setTab(t);
      scrollTo(0, 0);
    };
  const salva = async (l: S[], n: string) =>
    setMsg(
      (await download(
        `${n}.json`,
        JSON.stringify(
          {
            app: 'one-piece',
            v: 1,
            fichas: l,
            ...(Object.keys(cfg.sim).length ? { sim: cfg.sim } : {}),
          },
          null,
          1,
        ),
      ))
        ? 'Arquivo salvo'
        : 'O arquivo não foi salvo',
    );
  const carrega = async () => {
    const f = await pick('.json,application/json');
    if (!f) return;
    try {
      const o = JSON.parse(await f.text()),
        so = !!o?.mesa;
      const l = (Array.isArray(o?.fichas) ? o.fichas : so ? [] : [o])
        .map((q: unknown) => conserta(q))
        .filter(Boolean) as S[];
      if (!l.length && !so) throw new Error('Esse arquivo não é desta ficha de One Piece.');
      if (o?.sim) {
        const z = lerSb(o.sim);
        setCfg((c) => ({ ...c, sim: { ...z, ...c.sim } }));
      }
      if (so) {
        setMesa(() => lerMesa(o.mesa));
        if (!l.length) {
          grava();
          setId(null);
          setMs(true);
        }
      }
      if (emb && !naMesa) {
        if (!l.length) throw new Error('Esse arquivo é da mesa do mestre. Abra na campanha.');
        if (
          await askConfirm({
            title: 'Trocar esta ficha?',
            message: `Tudo aqui dá lugar a ${l[0].nome || 'essa ficha'}. Dá para desfazer pela seta.`,
            confirmLabel: 'Trocar',
          })
        ) {
          up('carregar', () => l[0]);
          setModal(null);
          vai('ficha');
          setMsg(`${l[0].nome || 'Ficha'} carregada`);
        }
        return;
      }
      if (naMesa && !so)
        throw new Error('Esse arquivo é de uma ficha. Aqui entra o da mesa do mestre.');
      let u = '';
      for (const x of naMesa ? [] : l) u = poe(x);
      setModal(null);
      if (l.length === 1 && !ms) {
        grava();
        abre(u, l[0]);
      }
      setMsg(
        !l.length
          ? 'Mesa carregada'
          : l.length > 1
            ? `${l.length} fichas carregadas`
            : `${l[0].nome || 'Ficha'} carregada`,
      );
    } catch (x) {
      setMsg(x instanceof SyntaxError ? 'O arquivo não é um JSON válido.' : (x as Error).message);
    }
  };
  const ctx: Ap = {
      s,
      up,
      open: setModal,
      close,
      toast: setMsg,
      go: vai,
      cfg,
      setCfg,
      tela,
      mesa,
      setMesa,
    },
    undo = () => {
      const u = hist.current.pop();
      if (!u) return;
      cur.current = u.s;
      sujo.current = true;
      setS(u.s);
      setNh(hist.current.length);
    },
    fs = useMemo(
      () =>
        emb
          ? emb.gp
          : id
            ? []
            : rows.flatMap((r) => {
                const x = le(r.id);
                return x ? [{ id: r.id, s: x }] : [];
              }),
      [rows, id, ms, emb],
    ),
    B = (l: string, i: string, f: () => void) => (
      <button className="b jl" onClick={f}>
        <Ic n={i} s={26} />
        {l}
      </button>
    );
  const nT = (q: (typeof TABS)[0]) => (s.lado === 'm' && q[3]) || q[1],
    PU = puM(s),
    PE = peM(s);
  const menu = (
    <Mod t="Menu" w={600}>
      <div className="mnu">
        {B('Vida', 'heart-organ', () => setModal(<Vida />))}
        {B('Descansar', 'bed', () => setModal(<Descanso />))}
        {B('Experiência', 'laurels', () => setModal(<Xp />))}
        {B('Fim de sessão', 'laurels', () => setModal(<Sessao />))}
        {B('Dados e registro', 'rolling-dices', () => vai('dados'))}
        {B('Montar passo a passo', 'person', () => vai('guia'))}
        {B(s.lado === 'm' ? 'Desertar' : 'Entrar para a Marinha', 'anchor', () =>
          setModal(<Trocar />),
        )}
        {B('Aparência', 'magic-swirl', () => setModal(<Tema />))}
        {B(
          s.lado === 'm' ? 'Folha de serviço em imagem' : 'Cartaz em imagem',
          'wanted-reward',
          () => setModal(<Retrato />),
        )}
        {B('Salvar JSON', 'house-keys', () => {
          close();
          void salva([s], slug(s.nome));
        })}
        {B('Carregar JSON', 'open-folder', carrega)}
        {B(lig ? 'Desligar sons' : 'Ligar sons', 'ringing-bell', () => setLig(trocaSom()))}
        {!emb && B('Todas as fichas', 'exit-door', inicio)}
        {emb?.navio &&
          B('Navio da campanha', 'caravel', () => {
            close();
            emb.irNavio();
          })}
      </div>
    </Mod>
  );
  const mais = (
    <Mod t="Mais" w={460}>
      <div className="mnu">
        {TABS.filter((q) => !NAV.includes(q[0]) && q[0] !== 'guia').map((q) => (
          <Fragment key={q[0]}>{B(nT(q), q[2], () => vai(q[0]))}</Fragment>
        ))}
        {B('Menu', 'swiss-army-knife', () => setModal('menu'))}
      </div>
    </Mod>
  );
  const apaga = async (i: string, n: string) => {
    if (
      await askConfirm({
        title: `Apagar ${n || 'esta ficha'}?`,
        message: 'Não dá para desfazer. Se quiser guardar, salve o arquivo antes.',
        confirmLabel: 'Apagar',
        danger: true,
      })
    ) {
      try {
        localStorage.removeItem('opr:f:' + i);
      } catch {
        /**/
      }
      setRows((l) => {
        const z = l.filter((q) => q.id !== i);
        W('opr:lista', z);
        return z;
      });
    }
  };
  const cen = tm.cena ?? tb.cena,
    criar = (l: 'p' | 'm', pronto?: boolean) => {
      const b = pronto ? sorteado(l, 3) : vazia(),
        z: S = {
          ...(b.lado === l ? b : { ...vira(b), pas: [] }),
          tema: { k: l === 'm' ? 'quartel' : 'mar' },
        };
      abre(poe(z), z);
      if (!pronto) {
        setTab('guia');
        setTl(null);
      }
    };
  const [sor, setSor] = useState(false);
  return (
    <Ctx.Provider value={ctx}>
      <div className={`fundo${cfg.cel.leve || tm.par ? ' par0' : ''}`}>
        <Fundo k={cen} img={tm.img} />
      </div>
      {!cfg.cel.leve && <Clima k={tm.cl ?? tb.cl ?? 'nada'} />}
      {ms && !id ? (
        <main className="pag">
          <Mestre
            gp={fs}
            abre={(i) => (emb ? emb.abre(i) : abre(i))}
            vira={(z) => {
              if (emb) {
                emb.cria(z);
                return;
              }
              const i = poe(z);
              setMsg(`${z.nome} virou ficha`);
              abre(i, z);
            }}
            daF={(i, f) => {
              if (emb) {
                emb.fruta(i, f);
                return;
              }
              const x = le(i);
              if (!x) return;
              const y = { ...x, fru: { ...f, tc: f.tc.length ? f.tc : [] } },
                z = segue(x, y);
              W('opr:f:' + i, { ...z, pu: puM(z) });
              setRows((r) => [...r]);
            }}
            acoes={
              <>
                <button
                  className="b"
                  onClick={async () =>
                    setMsg(
                      (await download(
                        'mesa-one-piece.json',
                        JSON.stringify({ app: 'one-piece', v: 1, mesa }, null, 1),
                      ))
                        ? 'Arquivo salvo'
                        : 'O arquivo não foi salvo',
                    )
                  }
                >
                  Salvar JSON
                </button>
                <button className="b" onClick={carrega}>
                  Carregar JSON
                </button>
                <button className="b" onClick={() => setModal(<TemaCasa />)}>
                  <Ln n="tinta" s={18} />
                  Tema
                </button>
                {!emb && (
                  <button
                    className="b p"
                    onClick={() => {
                      setMs(false);
                      scrollTo(0, 0);
                    }}
                  >
                    Início
                  </button>
                )}
              </>
            }
          />
        </main>
      ) : !id ? (
        <main className="casa">
          <header>
            <h1 className={`lgo${cfg.sim.t ? ' im' : ''}`} aria-label="One Piece">
              <Simb k="t" l="" h={250} cor="var(--bt)">
                <span>One</span>
                <span>Piece</span>
              </Simb>
            </h1>
            <p className="cps">Ficha de fã, não oficial, para o OP RPG 1.4</p>
          </header>
          <section className="lds">
            <button className="ld pir" onClick={() => criar('p')}>
              <Simb k="p" l="" h={210}>
                <Jolly j={{ cr: 0, os: 0, ad: 1, ol: 0, c: '#ffffff', f: '#16181d' }} s={230} nu />
              </Simb>
              <b>Pirata</b>
              <span>Um bando, uma bandeira e um preço pela sua cabeça.</span>
            </button>
            <button className="ld mar" onClick={() => criar('m')}>
              <Simb k="m" l="" h={165}>
                <Divisa p={12} s={200} />
              </Simb>
              <b>Marinha</b>
              <span>Um uniforme, uma patente e uma ideia de justiça.</span>
            </button>
          </section>
          <div className="lin centro cac">
            <button className="b gr" onClick={() => setSor(!sor)} aria-expanded={sor}>
              <Ic n="rolling-dices" s={24} />
              Sortear um pronto
            </button>
            {sor && (
              <>
                <button className="b p gr" onClick={() => criar('p', true)}>
                  Pirata
                </button>
                <button className="b p gr" onClick={() => criar('m', true)}>
                  Marinheiro
                </button>
              </>
            )}
            <button
              className="b gr"
              onClick={() => {
                setMs(true);
                scrollTo(0, 0);
              }}
            >
              <Ic n="island" s={24} />
              Mesa do mestre
            </button>
            <button className="b gr" onClick={carrega}>
              Carregar JSON
            </button>
            <button className="b gr" onClick={() => setModal(<TemaCasa />)}>
              <Ln n="tinta" s={20} />
              Tema
            </button>
          </div>
          {fs.length > 0 && (
            <section className="pn">
              <div className="pnt">
                <h2>Tripulação</h2>
                <span className="pne">
                  <button
                    className="b s"
                    onClick={() =>
                      salva(
                        fs.map((f) => f.s),
                        'minha-tripulacao',
                      )
                    }
                  >
                    Salvar todos em JSON
                  </button>
                </span>
              </div>
              <div className="fis">
                {fs.map(({ id: i, s: x }) => (
                  <article key={i} className={`fi ${x.lado === 'm' ? 'srv' : 'wnt'}`}>
                    <button className="fia" onClick={() => abre(i)}>
                      <span className="fif">
                        <Foto s={x} i={100} />
                      </span>
                      <b>{x.nome || 'Sem nome'}</b>
                      <small>
                        {est(x.est)?.n ?? 'Sem estilo'}, nível {x.nv}. {x.pv} de {pvM(x)} PV
                      </small>
                      <em>{x.lado === 'm' ? patente(x).n : bl(x.rec)}</em>
                    </button>
                    <footer>
                      <button className="lk" onClick={() => salva([x], slug(x.nome))}>
                        Salvar
                      </button>
                      <button
                        className="lk"
                        onClick={() => {
                          poe({ ...x, nome: `${x.nome || 'Sem nome'} (cópia)` });
                        }}
                      >
                        Duplicar
                      </button>
                      <IB n="x" t={`Apagar ${x.nome}`} s={17} on={() => apaga(i, x.nome)} />
                    </footer>
                  </article>
                ))}
              </div>
            </section>
          )}
          <p className="rod">
            Projeto de fã, sem ligação com os donos de One Piece. Créditos em Regras, na parte
            Sobre.
          </p>
        </main>
      ) : (
        <>
          <header className="bar">
            {!emb && <IB n="esq" t="Todas as fichas" on={inicio} />}
            <b className="nm">{s.nome || 'Sem nome'}</b>
            <nav aria-label="Partes da ficha">
              {BR.map((q) => (
                <button
                  key={q[0]}
                  className={tab === q[0] ? 'on' : ''}
                  aria-current={tab === q[0] ? 'page' : undefined}
                  onClick={() => vai(q[0])}
                >
                  {nT(q)}
                </button>
              ))}
            </nav>
            <button
              className={`mi${s.pv <= pvM(s) / 4 ? ' g' : ''}`}
              title="HP"
              aria-label={`HP ${s.pv} de ${pvM(s)}`}
              onClick={() => setModal(<Vida />)}
            >
              <small>HP</small>
              {s.pv}
              {s.pvt > 0 && <em>+{s.pvt}</em>}
            </button>
            {PE > 0 && (
              <button
                className="mi"
                aria-label={`Energia ${s.pe}`}
                onClick={() => setModal(<Energia k="pe" />)}
              >
                <small>PE</small>
                {s.pe}
                {s.pet > 0 && <em>+{s.pet}</em>}
              </button>
            )}
            {PU + s.put > 0 && (
              <button
                className="mi"
                aria-label={`Usuário ${s.pu}`}
                onClick={() => setModal(<Energia k="pu" />)}
              >
                <small>PU</small>
                {s.pu}
                {s.put > 0 && <em>+{s.put}</em>}
              </button>
            )}
            <IB n="volta" t="Desfazer" d={!nh} on={undo} />
            <IB n="tinta" t="Aparência" on={() => setModal(<Tema />)} />
            <IB n="menu" t="Menu" on={() => setModal('menu')} />
          </header>
          {cheio && (
            <p className="che">
              A memória do navegador encheu. Salve a ficha em arquivo pelo menu.
            </p>
          )}
          <main className={`pag p-${tab}`} key={tab}>
            {tab === 'ficha' ? (
              <Ficha key={id} />
            ) : tab === 'golpes' ? (
              <Golpes />
            ) : tab === 'poderes' ? (
              <Poderes />
            ) : tab === 'bando' ? (
              <Lado />
            ) : tab === 'navio' ? (
              <Embarcacao />
            ) : tab === 'diario' ? (
              <Diario />
            ) : tab === 'pessoa' ? (
              <Pessoa />
            ) : tab === 'banco' ? (
              <Banco />
            ) : tab === 'dados' ? (
              <Dados />
            ) : tab === 'guia' ? (
              <Guia />
            ) : (
              <Regras />
            )}
            {tab !== 'guia' && (
              <div className="arq">
                <button className="b" onClick={() => salva([s], slug(s.nome))}>
                  Salvar JSON
                </button>
                <button className="b" onClick={carrega}>
                  Carregar JSON
                </button>
                <button className="b" onClick={() => setModal(<Retrato />)}>
                  {s.lado === 'm' ? 'Folha em imagem' : 'Cartaz em imagem'}
                </button>
                <button className="b" onClick={() => setModal(<Tema />)}>
                  <Ln n="tinta" s={18} />
                  Aparência
                </button>
              </div>
            )}
          </main>
          <nav className="nav" aria-label="Partes da ficha">
            {NAV.map((k, j) => {
              const q = TABS.find((z) => z[0] === k),
                on = q ? tab === k : !NAV.includes(tab);
              return (
                <Fragment key={k}>
                  {j === 2 && (
                    <button className="ago" onClick={() => setModal(<Rolar />)}>
                      <i>
                        <Ic n="rolling-dices" s={34} />
                      </i>
                      Rolar
                    </button>
                  )}
                  <button
                    className={on ? 'on' : ''}
                    aria-current={on ? 'page' : undefined}
                    onClick={() => (q ? vai(k) : setModal(mais))}
                  >
                    <Ic n={q?.[2] ?? 'swiss-army-knife'} s={24} />
                    {q?.[1] ?? 'Mais'}
                  </button>
                </Fragment>
              );
            })}
          </nav>
        </>
      )}
      {modal === 'menu' ? menu : modal}
      {tl && (
        <div className={`tela t-${tl.c}`} onClick={() => setTl(null)} role="status">
          <svg
            className="rai"
            viewBox="-50 -50 100 100"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <path key={i} d="M0 0L-5 -90H5z" transform={`rotate(${i * 15})`} />
            ))}
          </svg>
          <div>
            <span className="hal">
              <Ic n={tl.i} s={140} />
            </span>
            <b>{tl.t}</b>
            <p>{tl.x}</p>
          </div>
        </div>
      )}
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
      <DialogHost />
    </Ctx.Provider>
  );
}
