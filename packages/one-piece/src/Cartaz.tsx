/* O cartaz e a folha de serviço em imagem. */
import { useEffect, useRef } from 'react';
import { bl, est, patente, type S } from './calc';
import { IC } from './ic';
import { Mod, useApp } from './ui';
import { Jolly, Divisa, type Jl } from './arte';
import { salvaImg, slug } from './arq';
import { padrao, type Sb, type Sbs } from './simb';
import { renderToStaticMarkup } from 'react-dom/server';
export interface Pst {
  m: boolean;
  nome: string;
  epi: string;
  img: string;
  ic: string;
  rec: number;
  pat: number;
  uni: string;
  jr: Jl | null;
  band: string;
  pn?: string;
  sm?: Sb;
  sp?: Sb;
}
const im = (u: string) =>
    new Promise<HTMLImageElement | null>((ok) => {
      if (!u) return ok(null);
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => ok(null);
      i.src = u;
    }),
  sv = (b: string) => im(`data:image/svg+xml,${encodeURIComponent(b)}`),
  ico = (k: string, c: string) =>
    sv(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="600" height="600" color="${c}">${IC[k] ?? IC['pirate-captain'] ?? ''}</svg>`,
    );
export async function pinta(cv: HTMLCanvasElement, p: Pst) {
  const g = cv.getContext('2d')!,
    W = 1000,
    H = 1414,
    st = getComputedStyle(document.documentElement),
    V = (k: string) => st.getPropertyValue(k).trim();
  await Promise.all(
    ["40px 'Rye'", "700 40px 'Passion One'", "40px 'Saira Stencil One'", "700 30px 'Cabin'"].map(
      (f) => document.fonts.load(f),
    ),
  );
  const usa = !!(!p.m && p.sp && p.jr && padrao(p.jr)),
    [ph, ic, jr0, sg] = await Promise.all([
      im(p.img),
      ico(p.ic, p.m ? V('--f') : '#5a3a1c'),
      p.m
        ? sv(
            renderToStaticMarkup(<Divisa p={p.pat} s={400} />)
              .replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
              .replace(/var\(--(\w+)\)/g, (_, k) => V('--' + k)),
          )
        : p.jr
          ? sv(
              renderToStaticMarkup(<Jolly j={p.jr} s={400} />).replace(
                '<svg',
                '<svg xmlns="http://www.w3.org/2000/svg"',
              ),
            )
          : null,
      im(p.m ? (p.sm?.v ?? '') : usa ? p.sp!.v : ''),
    ]);
  const jr = usa ? null : jr0,
    tinge = (b: Sb, c: string) => {
      if (!sg || b.q !== 'c') return sg;
      const t = document.createElement('canvas');
      t.width = sg.width;
      t.height = sg.height;
      const q = t.getContext('2d')!;
      q.drawImage(sg, 0, 0);
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = c;
      q.fillRect(0, 0, t.width, t.height);
      return t;
    },
    sim = (b: Sb, x: number, y: number, w: number, h: number, c: string) => {
      const i = tinge(b, c);
      if (!i) return;
      const k = Math.min(w / i.width, h / i.height);
      g.drawImage(
        i,
        x + (w - i.width * k) / 2,
        y + (h - i.height * k) / 2,
        i.width * k,
        i.height * k,
      );
    };
  const T = (
      t: string,
      x: number,
      y: number,
      z: number,
      f: string,
      c: string,
      m = 860,
      w = 400,
      a: CanvasTextAlign = 'center',
    ) => {
      let q = z;
      do g.font = `${w} ${q}px ${f}`;
      while (g.measureText(t).width > m && (q -= 2) > 12);
      g.fillStyle = c;
      g.textAlign = a;
      g.fillText(t, x, y);
      return q;
    },
    rnd = (i: number) => {
      const x = Math.sin(i * 91.7) * 43758.5;
      return x - Math.floor(x);
    };
  const foto = (x: number, y: number, w: number, h: number, bg: string) => {
    g.fillStyle = bg;
    g.fillRect(x, y, w, h);
    if (ph) {
      const q = Math.max(w / ph.width, h / ph.height);
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.drawImage(
        ph,
        x + (w - ph.width * q) / 2,
        y + (h - ph.height * q) / 2,
        ph.width * q,
        ph.height * q,
      );
      g.restore();
    } else if (ic) {
      const z = Math.min(w, h) * 0.86;
      g.drawImage(ic, x + (w - z) / 2, y + (h - z) / 2, z, z);
    }
  };
  if (p.m) {
    const F = V('--f'),
      G = V('--g'),
      L = '#0b2447';
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.fillStyle = F;
    g.fillRect(0, 0, W, 210);
    g.fillStyle = G;
    g.fillRect(0, 210, W, 16);
    g.fillRect(0, H - 90, W, 12);
    g.fillStyle = F;
    g.fillRect(0, H - 78, W, 78);
    if (p.sm && sg) sim(p.sm, 100, 14, 800, 126, '#fff');
    else T('MARINHA', 500, 128, 118, "'Saira Stencil One'", '#fff');
    T('Folha de serviço', 500, 180, 38, "'Cabin'", '#fff', 800, 700);
    g.strokeStyle = L;
    g.lineWidth = 8;
    foto(70, 290, 500, 600, '#dfeaf4');
    g.strokeRect(70, 290, 500, 600);
    if (jr) g.drawImage(jr, 620, 290, 320, 320);
    T(p.pn ?? '', 780, 690, 64, "'Saira Stencil One'", L, 340);
    T(p.uni || 'Sem unidade', 780, 746, 32, "'Cabin'", '#40597a', 340, 700);
    T(p.nome || 'Sem nome', 500, 1030, 116, "'Saira Stencil One'", L);
    g.fillStyle = L;
    g.fillRect(70, 1064, 860, 6);
    if (p.epi) T(p.epi, 500, 1140, 54, "'Cabin'", '#40597a', 860, 700);
    T('Serve sob juramento', 500, 1260, 34, "'Cabin'", L, 860, 700);
    T('Ficha de fã, não oficial', 500, H - 30, 26, "'Cabin'", '#fff', 800, 700);
    return;
  }
  g.fillStyle = '#e9d3a1';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${110 + rnd(i) * 40},${70 + rnd(i + 5) * 30},30,${0.02 + rnd(i + 9) * 0.06})`;
    g.beginPath();
    g.arc(rnd(i * 2) * W, rnd(i * 3) * H, 1 + rnd(i * 5) * 13, 0, 6.3);
    g.fill();
  }
  const gr = g.createRadialGradient(500, 700, 300, 500, 700, 900);
  gr.addColorStop(0, 'rgba(120,70,20,0)');
  gr.addColorStop(1, 'rgba(100,54,14,.5)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  const K = '#4a2d14';
  g.strokeStyle = K;
  g.lineWidth = 7;
  g.strokeRect(34, 34, W - 68, H - 68);
  T('PROCURADO', 500, 196, 168, "'Rye'", K, 860);
  foto(110, 240, 780, 600, '#f6e8c4');
  g.lineWidth = 12;
  g.strokeRect(110, 240, 780, 600);
  T('VIVO OU MORTO', 500, 926, 66, "'Rye'", K, 860);
  T((p.nome || 'Sem nome').toUpperCase(), 500, 1066, 138, "'Rye'", K, 870);
  if (p.epi) T(p.epi, 500, 1122, 42, "'Cabin'", '#6b4524', 860, 700);
  T(bl(p.rec).replace('฿ ', '฿') + '-', 500, 1258, 118, "'Rye'", K, 860);
  if (usa) {
    g.fillStyle = p.jr!.f;
    g.fillRect(60, 1284, 104, 94);
    sim(p.sp!, 66, 1289, 92, 84, p.jr!.c);
  } else if (jr) g.drawImage(jr, 60, 1284, 104, 94);
  T(
    p.band || 'Quem tiver notícia, avise a base mais próxima',
    p.jr ? 180 : 500,
    1340,
    32,
    "'Cabin'",
    K,
    p.jr ? 480 : 860,
    700,
    p.jr ? 'left' : 'center',
  );
  T('Ficha de fã, não oficial', 940, 1372, 22, "'Cabin'", '#6b4524', 300, 700, 'right');
}
export const dePst = (s: S, z: Sbs = {}): Pst => ({
  sm: z.m,
  sp: z.p,
  m: s.lado === 'm',
  nome: s.nome,
  epi: s.epi,
  img: s.img,
  ic: est(s.est)?.i ?? 'pirate-captain',
  rec: s.rec,
  pat: s.pat,
  uni: s.uni,
  jr: s.jr,
  band: s.band,
  pn: patente(s).n,
});
export function Retrato() {
  const { s, toast, cfg } = useApp(),
    cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (cv.current) void pinta(cv.current, dePst(s, cfg.sim));
  }, [s, cfg.sim]);
  return (
    <Mod
      t={s.lado === 'm' ? 'Folha de serviço' : 'Cartaz de procurado'}
      w={560}
      foot={
        <button
          className="b p gr"
          onClick={() =>
            cv.current?.toBlob(async (b) => {
              if (b)
                toast(
                  (await salvaImg(`${slug(s.nome)}.png`, b))
                    ? 'Imagem salva'
                    : 'A imagem não foi salva',
                );
            }, 'image/png')
          }
        >
          Salvar imagem
        </button>
      }
    >
      <canvas
        ref={cv}
        width={1000}
        height={1414}
        className="ctv"
        role="img"
        aria-label={`Cartaz de ${s.nome || 'ninguém'}`}
      />
    </Mod>
  );
}
