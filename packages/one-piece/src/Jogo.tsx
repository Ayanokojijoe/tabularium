/* Na hora do jogo: testar, bater, usar técnica, vida, descanso e subir de nível. */
import { useState, type ReactNode } from 'react';
import { ABS, CUSTO, EXA, INC, XPS, type Ab } from './dados';
import {
  D,
  atkA,
  abA,
  atT,
  cdF,
  cdT,
  critA,
  cura,
  dadoA,
  danA,
  dvd,
  est,
  extraD,
  fere,
  gasta,
  grMax,
  inic,
  ix,
  log,
  longo,
  md,
  mdF,
  mdT,
  med,
  nvXp,
  peM,
  prof,
  puM,
  pvM,
  rola,
  segue,
  sn,
  tem as temP,
  total,
  uid,
  val,
  type Arm,
  type S,
} from './calc';
import { alcance, custo, dano, efeitos, vagas, type Pt, type Tc } from './fruta';
import { Esc, Fd, Ic, Mod, Ps, Tg, Tx, useApp } from './ui';
import { conta } from './Blocos';
import { ABN, AC, deTL, type Gp } from './golpe';
export { ABN, AC, deTL, type Gp };
import { Dado } from './poli';
import { lum } from './temas';
import { som } from './som';
import { rolaE, temMesa } from './rolar';
const vib = (l: boolean | undefined, p: number[]) => {
    if (l !== false)
      try {
        navigator.vibrate?.(p);
      } catch {
        /**/
      }
  },
  V = (k: string, d: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(k).trim() || d,
  COR = () => V('--f', '#e8372c'),
  C2 = () => V('--g', '#ffc928');
export const Dds = ({
  l,
  g = 0,
  v = 2,
  cor,
  s = 116,
}: {
  l: { n: number; v: number }[];
  g?: number;
  v?: number;
  cor?: string;
  s?: number;
}) => {
  const { s: f } = useApp(),
    c = cor ?? f.dk.cor;
  return (
    <div className="dls">
      {l.slice(0, 20).map((q, i) =>
        [4, 6, 8, 10, 12, 20].includes(q.n) ? (
          <Dado
            key={i}
            n={q.n}
            v={q.v}
            gira={g}
            s={s}
            cor={c ?? (i % 2 && lum(C2()) < 0.9 ? C2() : COR())}
            vel={v as 2}
          />
        ) : (
          <b key={i} className="sdd">
            {q.v}
          </b>
        ),
      )}
      {l.length > 20 && <b className="sdd">+{l.length - 20}</b>}
    </div>
  );
};
interface R20 {
  a: number;
  b?: number;
  v: number;
  g: number;
  tot: number;
}
/** O d20 com vantagem e ajuste. */
function useD(b: number, ruim: boolean, nome = 'Teste') {
  const { cfg } = useApp(),
    [vt, setVt] = useState<-1 | 0 | 1>(ruim ? -1 : 0),
    [aj, setAj] = useState(0),
    [r, setR] = useState<R20 | null>(null);
  return {
    vt,
    setVt,
    aj,
    setAj,
    r,
    setR,
    t: b + aj,
    go: (g = 0) => {
      som('dado');
      vib(cfg.cel.vib, [14, 24, 14]);
      if (temMesa()) {
        void rolaE(
          nome,
          `${vt ? (vt > 0 ? '2d20kh1' : '2d20kl1') : '1d20'}${b + aj ? sn(b + aj) : ''}`,
        ).then((q) => {
          if (!q) return;
          const m = q.x.find((z) => !z.fora)?.v ?? q.l[0];
          setR({ a: q.l[0], b: q.l[1], v: m, g: g + 1, tot: q.v });
        });
        return;
      }
      const a = D(20),
        c = vt ? D(20) : undefined,
        v = c === undefined ? a : vt > 0 ? Math.max(a, c) : Math.min(a, c),
        z = { a, b: c, v, g: g + 1, tot: v + b + aj };
      setR(z);
    },
  };
}
type U = ReturnType<typeof useD>;
const Pre = ({ u, n, b, ex }: { u: U; n: string; b: number; ex?: ReactNode }) => (
  <>
    <p className="cta">
      d20 {sn(b + u.aj)} <span>{n}</span>
    </p>
    <div className="lin ali">
      <Esc
        l="Situação"
        o={
          [
            [-1, 'Desvantagem'],
            [0, 'Normal'],
            [1, 'Vantagem'],
          ] as [number, string][]
        }
        v={u.vt}
        on={(v) => u.setVt(v as 0)}
      />
      <Ps l="Ajuste" v={u.aj} a={-20} b={20} on={u.setAj} />
      {ex}
    </div>
  </>
);
const Res = ({ u, vel, cr = 20, ok }: { u: U; vel: number; cr?: number; ok?: string }) => {
  const r = u.r!,
    c = r.v >= cr,
    f = r.v === 1;
  return (
    <>
      <Dds
        l={
          r.b === undefined
            ? [{ n: 20, v: r.a }]
            : [
                { n: 20, v: r.a },
                { n: 20, v: r.b },
              ]
        }
        g={r.g}
        v={vel}
        s={r.b === undefined ? 150 : 118}
      />
      <div
        className={`fim ${c ? 'cri' : f ? 'des' : ''}`}
        role="status"
        key={r.g}
        style={{ animationDelay: `${[0, 0.45, 0.9, 1.5][vel]}s` }}
      >
        <b className="gnd">{r.tot}</b>
        {(c || f || ok) && <p className="car">{c ? 'Crítico!' : f ? 'Um no dado' : ok}</p>}
        <small>
          {r.v} no dado {sn(r.tot - r.v)}
        </small>
      </div>
    </>
  );
};
export function Teste({ t, b, n, res }: { t: string; b: number; n: string; res?: boolean }) {
  const { s, up, close } = useApp(),
    u = useD(b, res ? s.ex >= 3 : s.ex >= 1, t),
    r = u.r,
    [cd, setCd] = useState(0),
    fim = () => {
      up('teste', (x) =>
        log(
          x,
          t,
          `${r!.v} ${sn(r!.tot - r!.v)}${cd ? ` contra ${cd}` : ''}`,
          String(r!.tot),
          cd ? (r!.tot >= cd ? 's' : 'f') : '',
        ),
      );
      close();
    };
  return (
    <Mod
      t={t}
      w={600}
      on={r ? fim : undefined}
      foot={
        r ? (
          <>
            <button className="b" onClick={() => u.go(r.g)}>
              Rolar de novo
            </button>
            <button className="b p gr" onClick={fim}>
              Pronto
            </button>
          </>
        ) : (
          <button className="b p gr" onClick={() => u.go()}>
            Rolar
          </button>
        )
      }
    >
      {r ? (
        <div className="rsl">
          <Res u={u} vel={s.dk.vel} ok={cd ? (r.tot >= cd ? 'Conseguiu' : 'Não deu') : undefined} />
        </div>
      ) : (
        <div className="grid gap-4">
          <Pre u={u} n={n} b={b} />
          {(res ? s.ex >= 3 : s.ex >= 1) && <p className="avs">Desvantagem por exaustão.</p>}
          <div>
            <p className="lab">Dificuldade, se o mestre disser</p>
            <div className="lin">
              {[0, 5, 10, 15, 20, 25].map((c) => (
                <button key={c} className={`b s${cd === c ? ' sel' : ''}`} onClick={() => setCd(c)}>
                  {c || 'Não sei'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </Mod>
  );
}
interface Dn {
  v: number;
  l: number[];
  n: number;
  g: number;
}
const dobra = (d: string) => d.replace(/(\d*)d(\d+)/g, (_, a, b) => `${+(a || 1) * 2}d${b}`);
const Dano = ({ d, t, vel }: { d: Dn; t: string; vel: number }) => (
  <div className="dnr">
    {d.l.length > 0 && (
      <Dds
        l={d.l.map((v) => ({ n: d.n, v }))}
        g={d.g}
        v={Math.min(1, vel)}
        s={d.l.length > 8 ? 52 : d.l.length > 3 ? 66 : 88}
      />
    )}
    <p className="gd2" role="status">
      <b>{d.v}</b> de dano
    </p>
    <small>{t}</small>
  </div>
);
export function Ataque({ id }: { id: string }) {
  const { s, up, close } = useApp(),
    w = s.ws.find((q) => q.id === id) as Arm,
    u = useD(w ? atkA(s, w) : 0, s.ex >= 3, `${w?.n}: acerto`),
    [m5, setM5] = useState(false),
    [sil, setSil] = useState(false),
    [el, setEl] = useState(false),
    [hk, setHk] = useState(s.hk.arm >= 3),
    [dn, setDn] = useState<Dn | null>(null),
    r = u.r;
  if (!w) return null;
  const cr = critA(s, w),
    c = !!r && r.v >= cr,
    base = danA(s, w),
    partes = [
      dadoA(s, w),
      sil ? extraD(s) : '',
      el ? '1d10' : '',
      hk && s.hk.arm >= 3 ? (s.hk.arm >= 8 ? '1d6' : '1d4') : '',
    ].filter(Boolean),
    br =
      c && ['espadachim', 'oni'].includes(s.est) && s.nv >= 6
        ? `${s.nv >= 18 ? 3 : s.nv >= 14 ? 2 : 1}${dadoA(s, w).replace(/^\d*/, '')}`
        : '',
    fm = `${(c ? partes.map(dobra) : partes).join('+')}${br ? '+' + br : ''}${base + (m5 ? 10 : 0) ? sn(base + (m5 ? 10 : 0)) : ''}`;
  const fim = () => {
      up('ataque', (x) =>
        log(
          x,
          w.n,
          `${r!.v} ${sn(r!.tot - r!.v)} para acertar${dn ? `. ${dn.v} de dano` : ''}`,
          dn ? String(dn.v) : String(r!.tot),
          c ? 'c' : r!.v === 1 ? 'd' : '',
        ),
      );
      close();
    },
    elr =
      s.rc === 'mink'
        ? 'Electro: +1d10 elétrico'
        : s.rc === 'lunariano' && !s.on.resi
          ? 'Fogo: +1d10'
          : '';
  return (
    <Mod
      t={w.n}
      w={640}
      on={r ? fim : undefined}
      foot={
        r ? (
          <>
            {!dn && (
              <button className="b" onClick={fim}>
                Errou
              </button>
            )}
            {!dn ? (
              <button
                className="b p gr"
                onClick={() => {
                  som('dado');
                  void rolaE(`${w.n}: dano`, fm).then((q) => q && setDn({ ...q, g: 1 }));
                }}
              >
                Dano {fm}
              </button>
            ) : (
              <button className="b p gr" onClick={fim}>
                Pronto
              </button>
            )}
          </>
        ) : (
          <button className="b p gr" onClick={() => u.go()}>
            Atacar
          </button>
        )
      }
    >
      {r ? (
        <div className="rsl">
          <Res u={{ ...u, r: { ...r, tot: r.tot - (m5 ? 5 : 0) } }} vel={s.dk.vel} cr={cr} />
          {dn && <Dano d={dn} t={`${fm} ${w.t}${c ? ', dados dobrados' : ''}`} vel={s.dk.vel} />}
        </div>
      ) : (
        <div className="grid gap-4">
          <Pre
            u={u}
            n={`contra a CR do alvo. ${ABS[ix(abA(s, w.a))].n}${w.pr ? '' : ', sem proficiência'}`}
            b={atkA(s, w) - (m5 ? 5 : 0)}
          />
          {w.x && <p className="di">{w.x}</p>}
          <div className="grid gap-1">
            {s.est === 'atirador' && s.nv >= 3 && w.a === 'd' && (
              <Tg l="Mira ousada" x="−5 para acertar, +10 no dano" v={m5} on={setM5} />
            )}
            {s.est === 'ninja' && (
              <Tg
                l={`Ataque Silencioso: +${extraD(s)}`}
                x="Uma vez por turno, com vantagem ou inimigo do alvo por perto"
                v={sil}
                on={setSil}
              />
            )}
            {elr && <Tg l={elr} x="Uma vez por turno, com ação bônus" v={el} on={setEl} />}
            {s.hk.arm >= 3 && (
              <Tg
                l={`Endurecimento: +${s.hk.arm >= 8 ? '1d6' : '1d4'}`}
                x="Só para dano físico"
                v={hk}
                on={setHk}
              />
            )}
          </div>
        </div>
      )}
    </Mod>
  );
}
/* ---------- técnica ---------- */
const LT: Record<string, string> = { for: 'F', des: 'D', con: 'C', sab: 'S', esp: 'E' };
export const deTc = (s: S, t: Tc): Gp => {
  const f = t.tp !== 'estilo',
    c = custo(t);
  return {
    n: t.n || 'Técnica sem nome',
    g: t.g,
    c: f && s.fru.esp === 2 && t.g === 1 && t.tp !== 'aux' ? 0 : c,
    p: f || total(s) ? 'pu' : 'pe',
    d: t.d ? `${dano(t)} ${t.dt}` : '',
    md: !t.d ? '' : t.ef.aut ? 'auto' : t.alv === 'um' ? 'a' : 's',
    tr: t.tr ? LT[t.tr] : '',
    co: t.co,
    al: alcance(t),
    ac: t.ac,
    du: t.ef.dur ? `${t.ef.dur} min` : '',
    x: [...efeitos(t), t.x].filter(Boolean).join('. '),
    cd: (f ? cdF(s) : cdT(s)) + (t.ef.cd ?? 0),
    at: (f ? mdF(s) : mdT(s)) + (t.ef.ace ?? 0),
    cr: t.ef.cri ? (t.ef.cri === 1 ? 19 : 18) : 20,
    so:
      f && s.fru.esp === 2 && t.d
        ? t.alv === 'um'
          ? md(s, 'esp')
          : Math.floor(md(s, 'esp') / 2)
        : 0,
  };
};
export const dePt = (s: S, p: Pt): Gp => ({
  n: `${p.n}: ${p.t}`,
  g: p.g ?? 1,
  c: p.pe ?? 0,
  p: 'pe',
  d: p.d ? `${p.d} Físico` : '',
  md: p.md ?? '',
  tr: p.tr ?? '',
  co: p.n === 'Claw Point' ? ['Sangramento'] : p.n === 'Horn Point' ? ['Caído'] : [],
  al: p.n === 'Wing Point' ? '6 m, Cone' : p.d ? 'Toque' : 'Pessoal',
  ac: p.ac ?? 'A',
  du: '',
  x: p.x,
  cd: cdF(s),
  at: mdF(s),
  cr: 20,
  pg: 199,
});
export function Usar({ g }: { g: Gp }) {
  const { s, up, close, toast } = useApp(),
    [ex, setEx] = useState(0),
    [fo, setFo] = useState(s.hk.arm >= 5),
    [sb, setSb] = useState(false),
    u = useD(g.at, s.ex >= 3, `${g.n}: acerto`),
    [pg, setPg] = useState(false),
    [dn, setDn] = useState<Dn | null>(null),
    r = u.r,
    c = g.c + ex,
    tem = temP(s, g.p),
    falta = c > tem,
    sobr = falta && g.p === 'pe' && g.g < 6 && !!g.pg && s.ex + g.g <= 5,
    P = g.p.toUpperCase();
  const paga = () => {
    up('técnica', (x) =>
      log(
        sb && sobr ? { ...x, ex: Math.min(6, x.ex + g.g) } : gasta(x, g.p, c),
        g.n,
        sb && sobr ? `Sobrecarga: +${g.g} de exaustão` : c ? `−${c} ${P}` : 'De graça',
        '',
        '',
      ),
    );
    setPg(true);
    if (g.md === 'a') u.go();
    else if (g.d) rolaD(false);
    else {
      toast(`${g.n}: usada`);
      close();
    }
  };
  const crt = !!r && r.v >= g.cr,
    dd = g.d.split(' ')[0],
    fm = (cr: boolean) => {
      let p: string[] = [...(g.d.match(/\d+d\d+/g) ?? [])];
      if (g.va && ex && g.va.d) p = [`${Math.min(g.va.mx, 1 + ex)}${g.va.d.replace(/^\d/, '')}`];
      if (fo && s.hk.arm >= 5 && p[0]) p = [...p, `${g.g}${p[0].replace(/^\d+/, '')}`];
      return (cr ? p.map(dobra) : p).join('+') + (g.so ? sn(g.so) : '');
    },
    rolaD = (cr: boolean) => {
      som('dado');
      void rolaE(`${g.n}: dano`, fm(cr)).then((q) => q && setDn({ ...q, g: (dn?.g ?? 0) + 1 }));
    };
  const fim = () => {
    if (dn || r)
      up('técnica', (x) =>
        log(
          x,
          g.n,
          `${r ? `${r.tot} para acertar. ` : ''}${dn ? `${dn.v} de dano` : 'Errou'}`,
          dn ? String(dn.v) : String(r?.tot ?? ''),
          crt ? 'c' : '',
        ),
      );
    close();
  };
  const efs = (
    <>
      {g.tr && (
        <p>
          <b>CD {g.cd}</b> de {[...g.tr].map((t) => ABN[t]).join(' e ')}
          {g.md === 's' ? '. Passou, metade do dano' : ''}
          {g.co.length > 0 && `. Falhou: ${g.co.join(', ')}`}
        </p>
      )}
      {!g.tr && g.md === 's' && (
        <p>
          <b>CD {g.cd}</b> de Destreza. Passou, metade do dano
        </p>
      )}
      {!g.tr && g.co.length > 0 && <p>Condição: {g.co.join(', ')}</p>}
      {g.x && <p>{g.x}.</p>}
    </>
  );
  return (
    <Mod
      t={g.n}
      w={660}
      on={pg ? fim : undefined}
      foot={
        !pg ? (
          <button className="b p gr" disabled={falta && !(sobr && sb)} onClick={paga}>
            {falta && sb ? 'Sobrecarregar' : c ? `Usar: ${c} ${P}` : 'Usar'}
          </button>
        ) : g.md === 'a' && !dn ? (
          <>
            <button className="b" onClick={fim}>
              Errou
            </button>
            <button className="b p gr" onClick={() => rolaD(crt)}>
              Dano {fm(crt)}
            </button>
          </>
        ) : (
          <button className="b p gr" onClick={fim}>
            Pronto
          </button>
        )
      }
    >
      {!pg ? (
        <div className="grid gap-4">
          <div className="fch">
            <span>
              <b>{g.g}º</b>grau
            </span>
            <span>
              <b>{AC[g.ac]}</b>para usar
            </span>
            <span>
              <b>{g.al}</b>alcance
            </span>
            {g.du && (
              <span>
                <b>{g.du}</b>duração
              </span>
            )}
            {g.d && (
              <span>
                <b>{g.d}</b>dano
              </span>
            )}
          </div>
          <div className="txt">
            {g.tl ? <p>{conta(g.tl, s)}</p> : efs}
            {g.pg && <p className="di">Texto completo na página {g.pg} do livro.</p>}
          </div>
          {g.md === 'a' && <Pre u={u} n="contra a CR do alvo" b={g.at} />}
          {g.va && (
            <Ps
              l={`${P} a mais`}
              v={ex}
              a={0}
              b={Math.min(g.va.mx - 1, Math.max(0, tem - g.c))}
              on={setEx}
            />
          )}
          {g.d && s.hk.arm >= 5 && (
            <Tg
              l={`Fortalecimento: +${g.g} dados`}
              x="Haki do Armamento, só com dano físico"
              v={fo}
              on={setFo}
            />
          )}
          {falta && (
            <p className="avs">
              Faltam {c - tem} {P}. Você tem {tem}.
            </p>
          )}
          {sobr && (
            <Tg
              l="Sobrecarregar o corpo"
              x={`Usa sem pagar e ganha ${g.g} de exaustão`}
              v={sb}
              on={setSb}
            />
          )}
        </div>
      ) : (
        <div className="rsl">
          {r && <Res u={u} vel={s.dk.vel} cr={g.cr} />}
          {dn && (
            <Dano
              d={dn}
              t={`${fm(crt)} ${g.d.replace(dd, '').trim()}${crt ? ', dados dobrados' : ''}`}
              vel={s.dk.vel}
            />
          )}
          <div className="txt centro">{efs}</div>
        </div>
      )}
    </Mod>
  );
}
/* ---------- vida e descanso ---------- */
export function Vida() {
  const { s, up, close, tela } = useApp(),
    [n, setN] = useState(5),
    [q, setQ] = useState(''),
    M = pvM(s),
    leva = (v: number) => {
      up('dano', (x) => log(fere(x, v), 'Levou dano', '', `−${v}`, 'f'));
      som('ruim');
      if (s.pv + s.pvt - v <= 0) {
        close();
        tela({
          t: 'Caiu!',
          x: 'Inconsciente. Alguém segura ele',
          c: 'ruim',
          i: 'knocked-out-stars',
        });
      } else close();
    },
    N = q ? Math.max(0, rola(q).v) : n;
  return (
    <Mod t="HP: Pontos de Vida" w={560}>
      <div className="grid gap-5">
        <p className="pvv">
          <b>{s.pv}</b> de {M}
          {s.pvt > 0 && <span> e {s.pvt} temporários</span>}
        </p>
        <Fd l="Quanto? Número ou dados">
          <Tx
            v={q || String(n)}
            on={(v) => {
              if (/^\d+$/.test(v)) {
                setN(+v);
                setQ('');
              } else setQ(v || '');
              if (!v) setN(0);
            }}
          />
        </Fd>
        <div className="lin">
          {[1, 5, 10, 20, 50].map((k) => (
            <button
              key={k}
              className="b s"
              onClick={() => {
                setQ('');
                setN((q ? 0 : n) + k);
              }}
            >
              +{k}
            </button>
          ))}
          <button
            className="b s"
            onClick={() => {
              setQ('');
              setN(0);
            }}
          >
            Zerar
          </button>
        </div>
        <div className="bt3">
          <button className="b per gr" onClick={() => leva(N)}>
            Levar dano
          </button>
          <button className="b gr" onClick={() => leva(Math.floor(N / 2))}>
            Metade
          </button>
          <button
            className="b p gr"
            onClick={() => {
              up('cura', (x) => log(cura(x, N), 'Recuperou vida', '', `+${N}`, 's'));
              close();
            }}
          >
            Curar
          </button>
          <button
            className="b gr"
            onClick={() => {
              up('temp', (x) => ({ ...x, pvt: Math.max(x.pvt, N) }));
              close();
            }}
          >
            Temporários
          </button>
        </div>
        {s.hk.arm >= 2 && (
          <button
            className="b"
            onClick={() => {
              up('haki', (x) =>
                log(
                  { ...x, pvt: Math.max(x.pvt, x.hk.arm >= 6 ? 60 : 30) },
                  'Endurecimento Defensivo',
                  '',
                  `+${s.hk.arm >= 6 ? 60 : 30}`,
                  's',
                ),
              );
              close();
            }}
          >
            <Ic n="shield-reflect" />
            Endurecimento Defensivo: {s.hk.arm >= 6 ? 60 : 30} temporários
          </button>
        )}
      </div>
    </Mod>
  );
}
export function Energia({ k }: { k: 'pe' | 'pu' }) {
  const { s, up } = useApp(),
    M = k === 'pe' ? peM(s) : puM(s),
    m = (n: number) =>
      up('campo ' + k, (x) => (n < 0 ? gasta(x, k, -n) : { ...x, [k]: Math.min(M, x[k] + n) })),
    q = k === 'pe' ? 'pet' : 'put';
  return (
    <Mod t={k === 'pe' ? 'PE: Pontos de Energia' : 'PU: Pontos de Usuário'} w={480}>
      <div className="grid gap-5">
        <p className="pvv">
          <b>{s[k]}</b> de {M}
          {s[q] > 0 && <span> e {s[q]} temporários</span>}
        </p>
        {k === 'pu' && !s.fru.t && (
          <p className="ntc">
            Todo personagem tem PU nesta ficha: o dobro do nível. Pelo livro, só quem comeu uma
            fruta usa. Para mudar o máximo, toque em Deslocamento.
          </p>
        )}
        <div className="lin ali">
          <Ps
            l="Temporários, gastos primeiro"
            v={s[q]}
            a={0}
            b={200}
            on={(n) => up('campo ' + q, (x) => ({ ...x, [q]: n }))}
          />
        </div>
        <div className="lin centro">
          {[-5, -2, -1, 1, 2, 5].map((n) => (
            <button key={n} className={`b gr${n > 0 ? ' p' : ''}`} onClick={() => m(n)}>
              {sn(n)}
            </button>
          ))}
        </div>
        <button className="b" onClick={() => m(M)}>
          Encher
        </button>
        <p className="di">
          {k === 'pe'
            ? 'Um descanso longo devolve metade do seu nível. Com exaustão, metade disso.'
            : 'Um descanso longo devolve tudo. A fruta usa Espírito.'}
        </p>
      </div>
    </Mod>
  );
}
export function Descanso() {
  const { s, up, close, tela } = useApp(),
    [r, setR] = useState<{ l: number[]; g: number } | null>(null),
    d = dvd(s),
    c = md(s, 'con'),
    M = pvM(s),
    gasta = async () => {
      const q = await rolaE('Dado de vida', `1d${d}`);
      if (!q) return;
      const v = q.v;
      som('dado');
      setR((x) => ({ l: [...(x?.l ?? []), v], g: (x?.g ?? 0) + 1 }));
      up('dado de vida', (x) =>
        log(
          cura({ ...x, dv: x.dv - 1 }, Math.max(0, v + c)),
          'Dado de vida',
          `d${d} ${sn(c)}`,
          `+${Math.max(0, v + c)}`,
          's',
        ),
      );
    };
  return (
    <Mod t="Descansar" w={620}>
      <div className="grid gap-6">
        <section className="dsc">
          <h3>
            <Ic n="camping-tent" s={34} />
            Curto, uma hora
          </h3>
          <p>
            Cada dado de vida gasto cura d{d} {sn(c)}. Restam {s.dv} de {s.nv}.
          </p>
          {r && <Dds l={r.l.slice(-4).map((v) => ({ n: d, v }))} g={r.g} v={1} s={74} />}
          <p className="pvv">
            <b>{s.pv}</b> de {M}
          </p>
          <button className="b p gr" disabled={!s.dv || s.pv >= M} onClick={gasta}>
            Gastar um dado de vida
          </button>
        </section>
        <section className="dsc">
          <h3>
            <Ic n="bed" s={34} />
            Longo, oito horas
          </h3>
          <p>
            Vida e Pontos de Usuário cheios, metade dos dados de vida,{' '}
            {s.ex > 0 ? Math.floor(Math.floor(s.nv / 2) / 2) : Math.floor(s.nv / 2)} de energia e 1
            exaustão a menos.
          </p>
          <button
            className="b p gr"
            onClick={() => {
              up('descanso', (x) => log(longo(x), 'Descanso longo', 'Dormiu bem', '', 's'));
              close();
              tela({ t: 'Bom dia', x: 'Barriga cheia, corpo novo', c: 'ok', i: 'sunrise' });
            }}
          >
            Dormir
          </button>
        </section>
      </div>
    </Mod>
  );
}
export function Exaustao() {
  const { s, up } = useApp();
  return (
    <Mod t="Exaustão" w={520}>
      <div className="grid gap-2">
        {EXA.map((e, i) => (
          <button
            key={e}
            className={`exb${s.ex === i ? ' on' : ''}${i && i <= s.ex ? ' ac' : ''}`}
            aria-pressed={s.ex === i}
            onClick={() =>
              up('exaustão', (x) => {
                const y = { ...x, ex: i };
                return { ...y, pv: Math.min(y.pv, pvM(y)) };
              })
            }
          >
            <b>{i}</b>
            {e}
          </button>
        ))}
        <p className="di mt-2">Os efeitos se somam. Um descanso longo com comida tira um nível.</p>
      </div>
    </Mod>
  );
}
export function Xp() {
  const { s, up, close, open } = useApp(),
    [n, setN] = useState(''),
    pr = s.nv < 20 ? XPS[s.nv] : 0,
    pode = nvXp(s.xp) > s.nv;
  return (
    <Mod
      t="Experiência"
      w={560}
      foot={
        pode ? (
          <button className="b p gr" onClick={() => open(<Subir />)}>
            Subir para o nível {s.nv + 1}
          </button>
        ) : undefined
      }
    >
      <div className="grid gap-5">
        <p className="pvv">
          <b>{s.xp.toLocaleString('pt-BR')}</b> XP
        </p>
        {pr > 0 && (
          <p>
            Faltam {Math.max(0, pr - s.xp).toLocaleString('pt-BR')} para o nível {s.nv + 1}.
          </p>
        )}
        <form
          className="lin nw"
          onSubmit={(e) => {
            e.preventDefault();
            const v = parseInt(n.replace(/\D/g, ''));
            if (v)
              up('xp', (x) =>
                log(
                  { ...x, xp: x.xp + v },
                  'Experiência',
                  '',
                  `+${v.toLocaleString('pt-BR')}`,
                  's',
                ),
              );
            setN('');
          }}
        >
          <Tx aria-label="Quanto ganhou" placeholder="Quanto ganhou" v={n} on={setN} />
          <button className="b p">Somar</button>
        </form>
        <div className="lin">
          {[100, 300, 500, 1000, 2500].map((v) => (
            <button
              key={v}
              className="b s"
              onClick={() =>
                up('xp', (x) => log({ ...x, xp: x.xp + v }, 'Experiência', '', `+${v}`, 's'))
              }
            >
              +{v}
            </button>
          ))}
        </div>
        {!pode && s.nv < 20 && (
          <button className="b" onClick={() => open(<Subir livre />)}>
            Subir de nível mesmo assim
          </button>
        )}
        {s.nv > 1 && (
          <button
            className="lk"
            onClick={() => {
              up('nível', (x) =>
                segue(x, { ...x, nv: x.nv - 1, xp: Math.min(x.xp, XPS[x.nv - 1] - 1) }),
              );
              close();
            }}
          >
            Voltar um nível
          </button>
        )}
      </div>
    </Mod>
  );
}
export function Subir({ livre }: { livre?: boolean }) {
  const { s, up, close, tela } = useApp(),
    n = s.nv + 1,
    inc = INC.includes(n) || (s.est === 'rokushiki' && (n === 6 || n === 14)),
    [pt, setPt] = useState<Partial<Record<Ab, number>>>({}),
    us = Object.values(pt).reduce((a, b) => a + b, 0),
    e = est(s.est),
    d = dvd(s),
    nov = (e?.c ?? []).filter((c) => c[1] === n),
    g = grMax(n) > grMax(s.nv) ? grMax(n) : 0,
    fv =
      s.fru.t && ['par', 'log', 'mit'].includes(s.fru.t)
        ? vagas(n, s.fru.esp).filter((v) => v.nv === n)
        : [],
    [ro, setRo] = useState<number | null>(null),
    kd: Ab[] =
      s.est === 'rokushiki' && (n === 6 || n === 14) ? ['for', 'des', 'con'] : ABS.map((a) => a.k);
  const vai = () => {
    up('nível', (x) => {
      const y = {
        ...x,
        nv: n,
        xp: Math.max(x.xp, XPS[n - 1]),
        bn: x.bn.map((b, i) => b + (pt[ABS[i].k] ?? 0)),
        pvx: x.pvx + (ro === null ? 0 : ro - med(d)),
      };
      return log(
        segue(x, y),
        `Nível ${n}`,
        [...nov.map((c) => c[0]), g ? `Técnicas de ${g}º grau` : ''].filter(Boolean).join(', ') ||
          'Mais forte',
        '',
        'c',
      );
    });
    som('cl');
    close();
    tela({
      t: `Nível ${n}`,
      x: nov[0]?.[0] ?? (g ? `Técnicas de ${g}º grau` : 'Mais perto do sonho'),
      c: 'ouro',
      i: 'laurels',
    });
  };
  if (n > 20)
    return (
      <Mod t="Nível 20" w={420}>
        <p>Não existe mais para onde subir. Só para onde navegar.</p>
      </Mod>
    );
  return (
    <Mod
      t={`Nível ${n}`}
      w={660}
      foot={
        <button className="b p gr" disabled={inc && us !== 2} onClick={vai}>
          {inc && us !== 2 ? `Distribua ${2 - us}` : 'Subir'}
        </button>
      }
    >
      <div className="grid gap-5">
        {livre && <p className="di">Seu XP vai para o mínimo deste nível.</p>}
        <section>
          <p className="lab">
            Vida: d{d} {sn(md(s, 'con'))}
          </p>
          <div className="lin">
            <button className={`b${ro === null ? ' sel' : ''}`} onClick={() => setRo(null)}>
              Fixo: {med(d)}
            </button>
            <button
              className={`b${ro !== null ? ' sel' : ''}`}
              onClick={() => {
                som('dado');
                void rolaE('Vida do nível novo', `1d${d}`).then((q) => q && setRo(q.v));
              }}
            >
              {ro === null ? 'Rolar o dado' : `Saiu ${ro}`}
            </button>
          </div>
        </section>
        {inc && (
          <section>
            <p className="lab">Incremento: some 2 pontos</p>
            <div className="abu">
              {kd.map((k) => {
                const q = pt[k] ?? 0,
                  v = val(s, k) + q;
                return (
                  <div key={k}>
                    <span>{ABS[ix(k)].n}</span>
                    <Ps
                      h
                      l={ABS[ix(k)].n}
                      v={v}
                      a={val(s, k)}
                      b={us < 2 ? Math.max(20, val(s, k)) : v}
                      on={(w) => setPt((z) => ({ ...z, [k]: w - val(s, k) }))}
                    />
                  </div>
                );
              })}
            </div>
          </section>
        )}
        {nov.length > 0 && (
          <section>
            <p className="lab">Você aprende</p>
            {nov.map((c) => (
              <p key={c[0]} className="tl">
                <b>{c[0]}.</b> {c[3]}. <small className="di">Pág. {c[2]}</small>
              </p>
            ))}
          </section>
        )}
        {g > 0 && (
          <p className="ntc">
            Técnicas de {g}º grau liberadas.{' '}
            {['espadachim', 'rokushiki'].includes(s.est) && 'Escolha as suas na aba Golpes.'}
          </p>
        )}
        {fv.length > 0 && (
          <p className="ntc">
            Sua fruta ganha {fv.length} {fv.length > 1 ? 'técnicas' : 'técnica'}. Monte na aba
            Poderes.
          </p>
        )}
        {n === 12 && <p className="ntc">O Haki desperta. Distribua os pontos na aba Poderes.</p>}
        {prof({ ...s, nv: n }) > prof(s) && (
          <p className="ntc">Proficiência sobe para {sn(prof({ ...s, nv: n }))}.</p>
        )}
      </div>
    </Mod>
  );
}
export function Rolar() {
  const { s, open } = useApp(),
    B = (t: string, i: string, f: ReactNode) => (
      <button className="b jl gr" onClick={() => open(f)}>
        <Ic n={i} s={26} />
        {t}
      </button>
    );
  return (
    <Mod t="Rolar" w={620}>
      <div className="grid gap-5">
        <div className="rlb">
          {ABS.map((a) => (
            <button key={a.k} onClick={() => open(<Teste t={a.n} n={a.n} b={md(s, a.k)} />)}>
              <b>{sn(md(s, a.k))}</b>
              {a.n}
            </button>
          ))}
        </div>
        <div className="mnu">
          {B('Iniciativa', 'sprint', <Teste t="Iniciativa" n="Destreza" b={inic(s)} />)}
          {s.ws.slice(0, 5).map((w) => (
            <span key={w.id} className="contents">
              {B(w.n, w.n === 'Soco' ? 'fist' : 'crossed-swords', <Ataque id={w.id} />)}
            </span>
          ))}
        </div>
      </div>
    </Mod>
  );
}
export const novaArm = (): Arm => ({
  id: uid(),
  n: 'Arma nova',
  d: '1d6',
  t: 'Cortante',
  a: 'f',
  al: '1,5 m',
  x: '',
  pr: true,
  b: 0,
});
export { CUSTO, atT };
