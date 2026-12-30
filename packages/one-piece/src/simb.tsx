/* Símbolos: imagens que a própria pessoa escolhe. Nada vem junto com a ficha. */
import type { ReactNode } from 'react';
import { Jolly, type Jl } from './arte';
import { pick } from './arq';
import { useApp } from './ui';
import type { Ks, Ms, Sb, Sbs } from './tipos';
export type { Sb, Sbs };
export const lerSb = (x: unknown): Sbs => {
  const o: Sbs = {};
  if (!x || typeof x !== 'object') return o;
  for (const k of ['m', 'p', 't'] as Ks[]) {
    const b = (x as Record<string, unknown>)[k] as Partial<Sb> | undefined,
      ok = (v: unknown): v is string =>
        typeof v === 'string' &&
        /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v) &&
        v.length < 3e6;
    if (b && ok(b.v))
      o[k] = {
        v: b.v,
        o: ok(b.o) ? b.o : b.v,
        q: b.q === 'c' || b.q === 'o' ? b.q : 'v',
        r: typeof b.r === 'number' && b.r > 0.05 && b.r < 20 ? b.r : 1,
      };
  }
  return o;
};
const abre = (u: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error('Não consegui abrir essa imagem.'));
    i.src = u;
  });
/** Tira o fundo branco e corta a sobra em volta. */
export async function trata(o: string, q: Ms): Promise<Sb> {
  const im = await abre(o),
    W = im.width,
    H = im.height,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(im, 0, 0);
  if (q === 'o') return { o, v: o, q, r: W / H };
  const D = g.getImageData(0, 0, W, H),
    d = D.data;
  if (q === 'c') {
    let mx = 1;
    const a = new Float32Array(W * H);
    for (let i = 0; i < a.length; i++) {
      a[i] = (255 - Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) * (d[i * 4 + 3] / 255);
      if (a[i] > mx) mx = a[i];
    }
    for (let i = 0; i < a.length; i++) {
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0;
      d[i * 4 + 3] = Math.max(0, (a[i] / mx - 0.04) / 0.96) * 255;
    }
  } else {
    const cl = (i: number) =>
        d[i * 4 + 3] < 20 || Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 226,
      vi = new Uint8Array(W * H),
      f: number[] = [],
      P = (i: number) => {
        if (!vi[i] && cl(i)) {
          vi[i] = 1;
          f.push(i);
        }
      };
    for (let x = 0; x < W; x++) {
      P(x);
      P((H - 1) * W + x);
    }
    for (let y = 0; y < H; y++) {
      P(y * W);
      P(y * W + W - 1);
    }
    while (f.length) {
      const i = f.pop()!,
        x = i % W;
      if (x) P(i - 1);
      if (x < W - 1) P(i + 1);
      if (i >= W) P(i - W);
      if (i < W * (H - 1)) P(i + W);
    }
    for (let i = 0; i < vi.length; i++) {
      if (vi[i]) {
        d[i * 4 + 3] = 0;
        continue;
      }
      const x = i % W;
      if (
        (x && vi[i - 1]) ||
        (x < W - 1 && vi[i + 1]) ||
        (i >= W && vi[i - W]) ||
        (i < W * (H - 1) && vi[i + W])
      ) {
        const m = Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
        d[i * 4 + 3] = Math.min(d[i * 4 + 3], 255 - m * 0.8);
        for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.max(0, d[i * 4 + k] - m * 0.6);
      }
    }
  }
  g.putImageData(D, 0, 0);
  let a = W,
    b = H,
    e = -1,
    h = -1;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (d[(y * W + x) * 4 + 3] > 24) {
        if (x < a) a = x;
        if (x > e) e = x;
        if (y < b) b = y;
        if (y > h) h = y;
      }
  if (e < a) return { o, v: o, q: 'o', r: W / H };
  const w = e - a + 1,
    z = h - b + 1,
    t = document.createElement('canvas');
  t.width = w;
  t.height = z;
  t.getContext('2d')!.drawImage(c, a, b, w, z, 0, 0, w, z);
  return { o, v: t.toDataURL('image/png'), q, r: w / z };
}
export async function escolhe(q: Ms): Promise<Sb | null> {
  const f = await pick('image/*');
  if (!f) return null;
  const u = URL.createObjectURL(f);
  try {
    const im = await abre(u),
      k = Math.min(1, 620 / Math.max(im.width, im.height)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.width * k));
    c.height = Math.max(1, Math.round(im.height * k));
    const g = c.getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, c.width, c.height);
    return await trata(c.toDataURL('image/png'), q);
  } finally {
    URL.revokeObjectURL(u);
  }
}
export const Img = ({ b, l, h, cor }: { b: Sb; l: string; h: number; cor?: string }) => {
  const st = { aspectRatio: String(b.r), width: `min(100%,${Math.round(h * b.r)}px)` };
  return b.q === 'c' ? (
    <span
      role="img"
      aria-label={l}
      className="smb"
      style={{
        ...st,
        background: cor ?? 'currentColor',
        WebkitMask: `url(${b.v}) center/100% 100% no-repeat`,
        mask: `url(${b.v}) center/100% 100% no-repeat`,
      }}
    />
  ) : (
    <img src={b.v} alt={l} className="smb" style={st} />
  );
};
/** O símbolo escolhido, ou o desenho da ficha. */
export const Simb = ({
  k,
  l,
  h,
  cor,
  children,
}: {
  k: Ks;
  l: string;
  h: number;
  cor?: string;
  children: ReactNode;
}) => {
  const b = useApp().cfg.sim[k];
  return b ? <Img b={b} l={l} h={h} cor={cor} /> : <>{children}</>;
};
export const padrao = (j: Jl) => !j.cr && !j.os && !j.ad && !j.ol;
/** A bandeira do bando. Sem desenho escolhido, usa o símbolo dos piratas. */
export const Band = ({ j, s }: { j: Jl; s: number }) => {
  const b = useApp().cfg.sim.p;
  return b && padrao(j) ? (
    <span className="bsm" style={{ background: j.f, width: s, height: s * 0.905 }}>
      <Img b={b} l="Bandeira" h={s * 0.78} cor={j.c} />
    </span>
  ) : (
    <Jolly j={j} s={s} />
  );
};
const LS: [Ks, string, string, Ms][] = [
  ['m', 'Marinha', 'Aparece na escolha do lado, na folha de serviço e na carreira', 'c'],
  [
    'p',
    'Piratas',
    'Aparece na escolha do lado e na bandeira de quem ainda não desenhou a sua',
    'v',
  ],
  ['t', 'Título', 'Fica no lugar do nome na tela inicial', 'v'],
];
export function Simbolos() {
  const { cfg, setCfg, toast } = useApp(),
    poe = (k: Ks, b?: Sb) =>
      setCfg((c) => {
        const n = { ...c.sim };
        if (b) n[k] = b;
        else delete n[k];
        return { ...c, sim: n };
      }),
    faz = async (k: Ks, f: () => Promise<Sb | null>) => {
      try {
        const b = await f();
        if (b) poe(k, b);
      } catch (e) {
        toast((e as Error).message);
      }
    };
  return (
    <>
      <p>
        Escolha as imagens no seu aparelho. Elas valem para todas as fichas daqui e vão junto quando
        você salva o JSON.
      </p>
      <div className="sbs">
        {LS.map(([k, n, x, q]) => {
          const b = cfg.sim[k];
          return (
            <article key={k}>
              <div className="sbv">
                {b ? <Img b={b} l={n} h={110} cor="var(--fp)" /> : <span>Sem imagem</span>}
              </div>
              <h3 className="sth">{n}</h3>
              <p className="di">{x}.</p>
              {b && (
                <div>
                  <p className="lab">Fundo branco</p>
                  <div className="lin">
                    {(
                      [
                        ['v', 'Tirar em volta'],
                        ['c', 'Só o desenho, na cor do tema'],
                        ['o', 'Deixar'],
                      ] as [Ms, string][]
                    ).map(([m, t]) => (
                      <button
                        key={m}
                        className={`b s${b.q === m ? ' sel' : ''}`}
                        aria-pressed={b.q === m}
                        onClick={() => faz(k, () => trata(b.o, m))}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="lin">
                <button className="b p" onClick={() => faz(k, () => escolhe(b?.q ?? q))}>
                  {b ? 'Trocar imagem' : 'Escolher imagem'}
                </button>
                {b && (
                  <button className="b" onClick={() => poe(k)}>
                    Tirar
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
