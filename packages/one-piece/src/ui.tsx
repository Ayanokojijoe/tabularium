/* Peças comuns. */
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { IC } from './ic';
import type { S } from './calc';
import type { Tm } from './temas';
import type { Mesa } from './mesa';
import type { Sbs } from './tipos';
export interface Cel {
  leve?: boolean;
  gr?: boolean;
  ic?: boolean;
  vib?: boolean;
  acesa?: boolean;
}
export interface Cfg {
  temas: { n: string; t: Tm }[];
  casa: Tm;
  cel: Cel;
  sim: Sbs;
}
export interface Tela {
  t: string;
  x: string;
  c: 'ok' | 'ruim' | 'ini' | 'ouro';
  i: string;
}
export interface App {
  s: S;
  up: (l: string, f: (s: S) => S) => void;
  open: (n: ReactNode) => void;
  close: () => void;
  toast: (t: string) => void;
  go: (t: string) => void;
  cfg: Cfg;
  setCfg: (f: (c: Cfg) => Cfg) => void;
  tela: (t: Tela) => void;
  mesa: Mesa;
  setMesa: (f: (m: Mesa) => Mesa) => void;
}
export const Ctx = createContext<App>(null as unknown as App);
export const useApp = () => useContext(Ctx);
export const Ic = ({ n, s = 20 }: { n: string; s?: number }) => (
  <svg
    viewBox="0 0 512 512"
    className="ico"
    width={s}
    height={s}
    aria-hidden="true"
    style={{ flex: 'none' }}
    dangerouslySetInnerHTML={{ __html: IC[n] ?? IC.uncertainty }}
  />
);
const LN: Record<string, string> = {
  info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.500v.1',
  tinta:
    'M12 3a9 9 0 100 18c1.500 0 2-1 1.500-2.200-.6-1.500.3-2.800 2-2.800H18a3 3 0 003-3c0-5.500-4-10-9-10zM7.500 11v.1M10 7.300v.1M14.500 7.300v.1',
  x: 'M5 5l14 14M19 5L5 19',
  mais: 'M12 5v14M5 12h14',
  dado: 'M12 2l9 5v10l-9 5-9-5V7z',
  lapis: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  volta: 'M9 7L4 12l5 5M4 12h11a5 5 0 010 10h-2',
  menu: 'M4 7h16M4 12h16M4 17h16',
  esq: 'M15 5l-7 7 7 7',
  baixo: 'M6 9l6 6 6-6',
  busca: 'M10.500 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM15.500 15.500L20 20',
  ok: 'M4 13l5 5L20 6',
  foto: 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 100 7 3.500 3.500 0 000-7z',
};
export const Ln = ({ n, s = 20 }: { n: string; s?: number }) => (
  <svg
    viewBox="0 0 24 24"
    width={s}
    height={s}
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ flex: 'none' }}
  >
    <path d={LN[n]} />
  </svg>
);
export const IB = ({
  n,
  t,
  on,
  d,
  s = 20,
}: {
  n: string;
  t: string;
  on: () => void;
  d?: boolean;
  s?: number;
}) => (
  <button type="button" className="ib" title={t} aria-label={t} onClick={on} disabled={d}>
    <Ln n={n} s={s} />
  </button>
);
export const Tx = ({
  v,
  on,
  area,
  ...p
}: {
  v: string;
  on: (v: string) => void;
  area?: boolean;
  placeholder?: string;
  className?: string;
  'aria-label'?: string;
  rows?: number;
  list?: string;
}) =>
  area ? (
    <textarea value={v} onChange={(e) => on(e.target.value)} {...p} />
  ) : (
    <input value={v} onChange={(e) => on(e.target.value)} {...p} />
  );
export const Fd = ({
  l,
  children,
  className = '',
}: {
  l: string;
  children: ReactNode;
  className?: string;
}) => (
  <label className={`fdd ${className}`}>
    <span className="lab">{l}</span>
    {children}
  </label>
);
export function Mod({
  t,
  children,
  foot,
  w = 640,
  on,
}: {
  t: string;
  children: ReactNode;
  foot?: ReactNode;
  w?: number;
  on?: () => void;
}) {
  const { close } = useApp(),
    c = on ?? close,
    r = useRef<HTMLDivElement>(null),
    cc = useRef(c);
  cc.current = c;
  useEffect(() => {
    const a = document.activeElement as HTMLElement | null;
    r.current?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && document.activeElement === document.body) cc.current();
    };
    addEventListener('keydown', k);
    const o = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      removeEventListener('keydown', k);
      document.body.style.overflow = o;
      a?.focus?.({ preventScroll: true });
    };
  }, []);
  return (
    <div
      className="mbg"
      onMouseDown={(e) => e.target === e.currentTarget && c()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          c();
        }
      }}
    >
      <div
        className="mod"
        ref={r}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t}
        style={{ maxWidth: w }}
      >
        <header>
          <h2>{t}</h2>
          <IB n="x" t="Fechar" on={c} />
        </header>
        <div className="bd">{children}</div>
        {foot && <footer>{foot}</footer>}
      </div>
    </div>
  );
}
const nr = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
export const hit = (q: string, ...t: (string | undefined)[]) => {
  const h = nr(t.filter(Boolean).join(' '));
  return nr(q)
    .split(/\s+/)
    .every((w) => h.includes(w));
};
export const Busca = ({
  v,
  on,
  p = 'Buscar',
}: {
  v: string;
  on: (v: string) => void;
  p?: string;
}) => (
  <div className="bus">
    <span>
      <Ln n="busca" s={17} />
    </span>
    <input aria-label={p} placeholder={p} value={v} onChange={(e) => on(e.target.value)} />
  </div>
);
export const Pn = ({
  t,
  end,
  children,
  c = '',
  i,
}: {
  t: ReactNode;
  end?: ReactNode;
  children: ReactNode;
  c?: string;
  i?: () => void;
}) => (
  <section className={`pn ${c}`}>
    <div className="pnt">
      <h2>{t}</h2>
      {i && <IB n="info" t="Como funciona" on={i} />}
      <span className="pne">{end}</span>
    </div>
    {children}
  </section>
);
export const Esc = <T extends string | number>({
  l,
  o,
  v,
  on,
}: {
  l: string;
  o: readonly [T, string][];
  v: T;
  on: (v: T) => void;
}) => (
  <div>
    <p className="lab">{l}</p>
    <div className="lin">
      {o.map(([k, n]) => (
        <button
          key={String(k)}
          type="button"
          className={`b s${v === k ? ' sel' : ''}`}
          aria-pressed={v === k}
          onClick={() => on(k)}
        >
          {n}
        </button>
      ))}
    </div>
  </div>
);
export const Ps = ({
  l,
  v,
  on,
  a = 0,
  b = 99,
  h,
}: {
  l: string;
  v: number;
  on: (n: number) => void;
  a?: number;
  b?: number;
  h?: boolean;
}) => (
  <div className="pss">
    {!h && <span className="lab">{l}</span>}
    <div>
      <button type="button" aria-label={`${l}: menos`} disabled={v <= a} onClick={() => on(v - 1)}>
        −
      </button>
      <b>{v}</b>
      <button type="button" aria-label={`${l}: mais`} disabled={v >= b} onClick={() => on(v + 1)}>
        +
      </button>
    </div>
  </div>
);
export const Tg = ({
  l,
  v,
  on,
  x,
  d,
}: {
  l: ReactNode;
  v: boolean;
  on: (v: boolean) => void;
  x?: string;
  d?: boolean;
}) => (
  <button
    type="button"
    className={`tgl${v ? ' on' : ''}`}
    role="switch"
    aria-checked={v}
    disabled={d}
    onClick={() => on(!v)}
  >
    <i />
    <span>
      {l}
      {x && <small>{x}</small>}
    </span>
  </button>
);
export const est = (o: Record<string, string | number>) => o as CSSProperties;
export const Info = ({ t, children }: { t: string; children: ReactNode }) => (
  <Mod t={t} w={520}>
    <div className="txt">{children}</div>
  </Mod>
);
export const Tag = ({ l, on, x }: { l: ReactNode; on: boolean; x: () => void }) => (
  <button type="button" className={`tg${on ? ' on' : ''}`} aria-pressed={on} onClick={x}>
    {l}
  </button>
);
export const N0 = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
export const Mais = ({ o, on }: { o: string[]; on: (v: string) => void }) => (
  <div className="lin mt-2">
    {o.map((q) => (
      <button key={q} type="button" className="tg" onClick={() => on(q)}>
        {q}
      </button>
    ))}
  </div>
);
