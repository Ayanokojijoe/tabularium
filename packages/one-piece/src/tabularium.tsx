/* A ficha dentro do Tabularium. Conversa por mensagens com a página que a abriu:
   recebe os valores da ficha, devolve só o que mudou e pede as rolagens à mesa de dados. */
import './fontes';
import './index.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App, { type Emb } from './App';
import { usaSalvador } from './arq';
import { puM, segue, type S } from './calc';
import { usaRolador, type Rol } from './rolar';
import { importa, lerBx, muda, semImg, FOLHA, type Val, type Vals } from './troca';
type Vem =
  | {
      op: 'ficha';
      id: string;
      nome: string;
      img: string;
      valores: Vals;
      bonus: Record<string, number>;
      mestre: boolean;
      navio: boolean;
    }
  | { op: 'mesa'; id: string; fichas: { id: string; nome: string; img: string; valores: Vals }[] }
  | { op: 'rolou'; id: number; rol: Rol | null }
  | { op: 'salvou'; id: number; foi: boolean };
const diz = (m: Record<string, unknown>) =>
  parent.postMessage({ de: 'one-piece', ...m }, location.origin);
const espera = new Map<number, (r: Rol | null) => void>();
let conta = 0;
document.documentElement.dataset.fora = '1';
usaRolador(
  (titulo, c) =>
    new Promise((ok) => {
      const id = ++conta;
      espera.set(id, ok);
      diz({ op: 'rola', id, titulo, conta: c });
    }),
);
const salvando = new Map<number, (foi: boolean) => void>();
usaSalvador(
  (nome, arquivo) =>
    new Promise((ok) => {
      const id = ++conta;
      salvando.set(id, ok);
      diz({ op: 'salva', id, nome, arquivo });
    }),
);
/* Imagem da fruta e do fundo: grandes demais para a sessão, ficam neste aparelho. */
const leImg = (id: string): { f?: string; t?: string } => {
  try {
    return JSON.parse(localStorage.getItem(`opr:img:${id}`) ?? '{}');
  } catch {
    return {};
  }
};
const comImg = (id: string, s: S): S => {
  const m = leImg(id);
  return {
    ...s,
    fru: m.f ? { ...s.fru, img: m.f } : s.fru,
    tema: m.t ? { ...s.tema, img: m.t } : s.tema,
  };
};
const poeImg = (id: string, s: S) => {
  const m = leImg(id),
    n = { f: s.fru.img, t: s.tema.img };
  if (m.f === n.f && m.t === n.t) return;
  try {
    if (n.f || n.t) localStorage.setItem(`opr:img:${id}`, JSON.stringify(n));
    else localStorage.removeItem(`opr:img:${id}`);
  } catch {
    /* sem espaço: a imagem não fica guardada */
  }
};
function Ponte() {
  const [v, setV] = useState<Exclude<Vem, { op: 'rolou' | 'salvou' }> | null>(null),
    [rev, setRev] = useState(0),
    [s, setS] = useState<S | null>(null),
    base = useRef<Vals>({}),
    ja = useRef<S | null>(null),
    vi = useRef(v),
    foi = useRef<string | null>(null);
  vi.current = v;
  const guarda = useRef((n: S) => {
    const q = vi.current;
    if (q?.op !== 'ficha') return;
    const d = muda(n, base.current, ja.current);
    poeImg(q.id, n);
    if (!q.mestre) {
      if (n.nome.trim() && n.nome !== q.nome) diz({ op: 'nome', nome: n.nome });
      if (n.img !== q.img && n.img !== foi.current) {
        foi.current = n.img;
        diz({ op: 'retrato', img: n.img });
      }
    }
    base.current = { ...base.current, ...d };
    ja.current = n;
    if (Object.keys(d).length) diz({ op: 'muda', valores: d });
  });
  useEffect(() => {
    const f = (e: MessageEvent) => {
      if (e.source !== parent || e.origin !== location.origin) return;
      const m = e.data as Vem;
      if (!m || typeof m !== 'object') return;
      if (m.op === 'rolou') {
        espera.get(m.id)?.(m.rol);
        espera.delete(m.id);
        return;
      }
      if (m.op === 'salvou') {
        salvando.get(m.id)?.(m.foi);
        salvando.delete(m.id);
        return;
      }
      if (m.op === 'mesa') {
        setV(m);
        return;
      }
      if (m.op !== 'ficha') return;
      const troca = vi.current?.op !== 'ficha' || vi.current.id !== m.id,
        bx = lerBx(m.bonus),
        n = comImg(m.id, importa(m.valores, m.nome, m.img));
      if (bx) n.bx = bx;
      setV(m);
      vi.current = m;
      base.current = m.valores;
      const a = ja.current;
      if (
        !troca &&
        a &&
        a.nome === n.nome &&
        a.img === n.img &&
        JSON.stringify(a.bx) === JSON.stringify(n.bx) &&
        !Object.keys(muda(n, {}, a)).length &&
        !Object.keys(muda(a, {}, n)).length
      )
        return;
      ja.current =
        Array.isArray(m.valores[FOLHA]) && (m.valores[FOLHA] as unknown[]).length ? n : null;
      setS(n);
      setRev((r) => r + 1);
    };
    addEventListener('message', f);
    diz({ op: 'pronta' });
    return () => removeEventListener('message', f);
  }, []);
  const gp = useMemo(
    () =>
      v?.op === 'mesa'
        ? v.fichas.map((f) => ({ id: f.id, s: importa(f.valores, f.nome, f.img) }))
        : [],
    [v],
  );
  const emb = useMemo((): Emb | null => {
    if (!v || (v.op === 'ficha' && !s)) return null;
    const z = s as S;
    return {
      modo: v.op === 'mesa' ? 'mesa' : v.mestre ? 'mestre' : 'ficha',
      s: z,
      rev,
      novo: v.op === 'ficha' && !v.mestre && !z.est && !z.rc,
      gp,
      chave: v.id,
      navio: v.op === 'ficha' && v.navio,
      guarda: guarda.current,
      abre: (id) => diz({ op: 'abre', id }),
      irNavio: () => diz({ op: 'navio' }),
      cria: (n) => diz({ op: 'cria', nome: n.nome, img: n.img, valores: muda(n, {}, null) }),
      fruta: (id, f) => {
        const g = gp.find((q) => q.id === id),
          o = v.op === 'mesa' ? v.fichas.find((q) => q.id === id) : undefined;
        if (!g || !o) return;
        const y = segue(g.s, { ...g.s, fru: f });
        diz({
          op: 'mudaDe',
          id,
          valores: muda(
            { ...semImg(y), nome: g.s.nome, pu: puM(y) } as S,
            o.valores,
            (o.valores[FOLHA] as Val[] | undefined)?.length ? g.s : null,
          ),
        });
      },
    };
  }, [v, s, rev, gp]);
  return emb ? <App key={emb.chave} emb={emb} /> : null;
}
createRoot(document.getElementById('root')!).render(<Ponte />);
