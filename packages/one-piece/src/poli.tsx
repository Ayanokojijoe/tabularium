/* Dados de verdade: poliedros girando, desenhados na hora. */
import { useEffect, useMemo, useRef } from 'react';
import { lum } from './temas';
type V3 = [number, number, number];
type M3 = [V3, V3, V3];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cx = (a: V3, b: V3): V3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  nor = (a: V3): V3 => {
    const l = Math.hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  ap = (m: M3, v: V3): V3 => [dot(m[0], v), dot(m[1], v), dot(m[2], v)],
  mul = (a: M3, b: M3): M3 => {
    const c = [0, 1, 2].map((j) => [b[0][j], b[1][j], b[2][j]] as V3);
    return a.map((r) => c.map((q) => dot(r, q))) as M3;
  };
const eixo = (u: V3, a: number): M3 => {
  const [x, y, z] = nor(u),
    c = Math.cos(a),
    s = Math.sin(a),
    t = 1 - c;
  return [
    [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
    [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
    [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
  ];
};
const F = 1.618033988749895,
  pm = [-1, 1],
  VS: Record<number, () => V3[]> = {
    4: () => [
      [1, 1, 1],
      [1, -1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
    ],
    6: () => pm.flatMap((a) => pm.flatMap((b) => pm.map((c) => [a, b, c] as V3))),
    8: () =>
      pm.flatMap(
        (a) =>
          [
            [a, 0, 0],
            [0, a, 0],
            [0, 0, a],
          ] as V3[],
      ),
    10: () => {
      const h = 0.105;
      return [
        ...Array.from(
          { length: 10 },
          (_, i) =>
            [Math.cos((i * Math.PI) / 5), Math.sin((i * Math.PI) / 5), i % 2 ? h : -h] as V3,
        ),
        [0, 0, 1.0],
        [0, 0, -1.0],
      ];
    },
    12: () => [
      ...pm.flatMap((a) => pm.flatMap((b) => pm.map((c) => [a, b, c] as V3))),
      ...pm.flatMap((a) =>
        pm.flatMap(
          (b) =>
            [
              [0, a / F, b * F],
              [a / F, b * F, 0],
              [a * F, 0, b / F],
            ] as V3[],
        ),
      ),
    ],
    20: () =>
      pm.flatMap((a) =>
        pm.flatMap(
          (b) =>
            [
              [0, a, b * F],
              [a, b * F, 0],
              [a * F, 0, b],
            ] as V3[],
        ),
      ),
  };
interface Fc {
  p: V3[];
  n: V3;
  c: V3;
  u: V3;
  v: V3;
  r: number;
}
const memo: Record<number, Fc[]> = {};
const faces = (n: number): Fc[] => {
  if (memo[n]) return memo[n];
  const raw = VS[n](),
    L = Math.max(...raw.map((q) => Math.hypot(...q))),
    vs = raw.map((q) => q.map((z) => z / L) as V3),
    out: Fc[] = [],
    tol = n === 10 ? 0.012 : 1e-4;
  for (let i = 0; i < vs.length; i++)
    for (let j = i + 1; j < vs.length; j++)
      for (let k = j + 1; k < vs.length; k++) {
        let m = nor(cx(sub(vs[j], vs[i]), sub(vs[k], vs[i]))),
          d = dot(m, vs[i]);
        if (Math.abs(d) < 0.05) continue;
        if (d < 0) {
          m = m.map((q) => -q) as V3;
          d = -d;
        }
        if (vs.some((q) => dot(q, m) > d + tol)) continue;
        if (out.some((q) => dot(q.n, m) > 0.995)) continue;
        const p = vs.filter((q) => dot(q, m) > d - tol),
          c = p.reduce(
            (a, q) =>
              [a[0] + q[0] / p.length, a[1] + q[1] / p.length, a[2] + q[2] / p.length] as V3,
            [0, 0, 0] as V3,
          ),
          top =
            n === 10
              ? p.reduce((a, q) => (Math.abs(q[2]) > Math.abs(a[2]) ? q : a))
              : n === 6
                ? (p[0].map((z, k) => (z + p[1][k]) / 2) as V3)
                : p[0],
          v = nor(sub(top, c)),
          u = cx(v, m),
          an = (q: V3) => {
            const w = sub(q, c);
            return Math.atan2(dot(w, v), dot(w, u));
          };
        p.sort((a, b) => an(a) - an(b));
        const r = Math.min(
          ...p.map((q, z) => {
            const w = p[(z + 1) % p.length],
              mid: V3 = [(q[0] + w[0]) / 2, (q[1] + w[1]) / 2, (q[2] + w[2]) / 2];
            return Math.hypot(...sub(mid, c));
          }),
        );
        out.push({ p, n: m, c, u, v, r });
      }
  return (memo[n] = out);
};
const rg = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
  tom = (h: string, k: number) => {
    const c = rg(h);
    return `rgb(${c.map((q) => Math.round(k < 1 ? q * k : q + (255 - q) * (k - 1))).join(',')})`;
  },
  TL = mul(eixo([1, 0, 0], -0.2), eixo([0, 1, 0], 0.17));
function pinta(
  g: CanvasRenderingContext2D,
  S: number,
  n: number,
  m: M3,
  cor: string,
  fim: boolean,
  val: number,
) {
  const fs = faces(n),
    R = S * 0.46,
    tx = lum(cor) > 0.3 ? '#1a0f24' : '#ffffff',
    L = nor([-0.4, 0.7, 0.75]);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, S, S);
  const P = (v: V3) => {
    const z = 3.6 / (3.6 - v[2]);
    return [S / 2 + v[0] * R * z * 0.9, S / 2 - v[1] * R * z * 0.9];
  };
  const vis = fs
    .map((f, i) => ({ f, i, n: ap(m, f.n), c: ap(m, f.c) }))
    .filter((q) => q.n[2] > 0.02 + 0.1 * q.c[2] * 0)
    .sort((a, b) => a.c[2] - b.c[2]);
  for (const q of vis) {
    const pts = q.f.p.map((v) => P(ap(m, v))),
      k = 0.38 + Math.max(0, dot(q.n, L)) * 0.82,
      c = P(q.c),
      gd = g.createRadialGradient(c[0] - R * 0.15, c[1] - R * 0.2, 0, c[0], c[1], R * 0.9);
    gd.addColorStop(0, tom(cor, k + 0.16));
    gd.addColorStop(1, tom(cor, k * 0.8));
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
    g.fillStyle = gd;
    g.fill();
    g.lineJoin = 'round';
    g.lineWidth = Math.max(1, S * 0.012);
    g.strokeStyle = tom(cor, 1.45);
    g.stroke();
    const u = ap(m, q.f.u),
      v = ap(m, q.f.v),
      z = q.f.r * (n === 4 ? 1.15 : n === 10 ? 1.05 : 1.12) * R;
    g.save();
    g.setTransform(u[0], -u[1], -v[0], v[1], c[0], c[1]);
    g.globalAlpha = Math.min(1, q.n[2] * 1.6);
    g.fillStyle = fim && q.i === val - 1 ? tx : tx;
    g.font = `400 ${z}px 'Righteous','Rubik',sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const t = String(q.i + 1);
    if (n === 6) {
      const w = z * 0.33,
        L: [number, number][] = [
          [],
          [[0, 0]],
          [
            [-1, -1],
            [1, 1],
          ],
          [
            [-1, -1],
            [0, 0],
            [1, 1],
          ],
          [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ],
          [
            [-1, -1],
            [1, -1],
            [0, 0],
            [-1, 1],
            [1, 1],
          ],
          [
            [-1, -1],
            [1, -1],
            [-1, 0],
            [1, 0],
            [-1, 1],
            [1, 1],
          ],
        ][q.i + 1] as [number, number][];
      for (const [x, y] of L) {
        g.beginPath();
        g.arc(x * w, y * w, z * 0.115, 0, 6.3);
        g.fill();
      }
    } else g.fillText(t, 0, z * 0.06);
    if (n > 8 && (t === '6' || t === '9')) g.fillRect(-z * 0.2, z * 0.42, z * 0.4, z * 0.06);
    g.restore();
  }
}
/** Um dado de n lados que para no valor v. Muda `gira` para rolar de novo. */
export function Dado({
  n,
  v,
  gira = 0,
  s = 120,
  cor,
  vel = 2,
  l,
  c = '',
}: {
  n: number;
  v: number;
  gira?: number;
  s?: number;
  cor: string;
  vel?: number;
  l?: string;
  c?: string;
}) {
  const cv = useRef<HTMLCanvasElement>(null),
    ant = useRef(0),
    w = useMemo(
      () =>
        Math.round(
          s * Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio || 1 : 1),
        ),
      [s],
    );
  useEffect(() => {
    const e = cv.current,
      g = e?.getContext('2d');
    if (!e || !g) return;
    const f = faces(n)[Math.max(0, Math.min(n - 1, v - 1))];
    if (!f) return;
    const fin = mul(TL, [f.u, f.v, f.n]),
      rola = ant.current !== gira;
    ant.current = gira;
    const dur = [0, 550, 1000, 1700][vel];
    if (!rola || !dur || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      pinta(g, w, n, fin, cor, true, v);
      void document.fonts?.load("20px 'Righteous'").then(() => pinta(g, w, n, fin, cor, true, v));
      return;
    }
    const ax: V3 = [Math.random() - 0.5, Math.random() - 0.5, 0.25],
      q = (3 + Math.random() * 2) * 6.283 * (dur / 1000 + 0.4),
      t0 = performance.now(),
      D = dur * (0.85 + Math.random() * 0.15);
    let id = 0;
    const p = (t: number) => {
      const k = Math.min(1, (t - t0) / D),
        z = (1 - k) ** 2.6;
      pinta(g, w, n, mul(eixo(ax, q * z), fin), cor, k === 1, v);
      if (k < 1) id = requestAnimationFrame(p);
    };
    id = requestAnimationFrame(p);
    return () => cancelAnimationFrame(id);
  }, [n, v, gira, cor, w, vel]);
  return (
    <canvas
      ref={cv}
      width={w}
      height={w}
      style={{ width: s, height: s }}
      className={`ddo ${c}`}
      role="img"
      aria-label={l ?? `d${n}: ${v}`}
    />
  );
}
export const FCS = (n: number) => faces(n).length;
