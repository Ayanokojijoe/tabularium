/* Modelos: mudam o desenho da ficha, não só a cor. */
import type { CSSProperties, ReactNode } from 'react';
import { ABS } from './dados';
import { bl, md, patente, sn, val, type S } from './calc';
import { acha, type Tm } from './temas';
export const MODS: [string, string, string][] = [
  ['', 'Do convés', 'Leme no meio e três colunas'],
  ['manga', 'Mangá', 'Quadros cortados, retícula e grito'],
  ['bordo', 'Diário de bordo', 'Caderno aberto, letra à mão e frasco de tinta'],
  ['jornal', 'Jornal', 'Manchete e colunas de verdade'],
  ['arena', 'Jogo de luta', 'Barras no topo e gráfico de cinco pontas'],
  ['mapa', 'Mapa do tesouro', 'Cada habilidade é uma ilha'],
  ['mural', 'Mural da taverna', 'Papéis pregados e canecas de vida'],
  ['arquivo', 'Arquivo secreto', 'Pastas, carimbo e medidores'],
  ['cartas', 'Mesa de cartas', 'Habilidades na mão, vida em fichas'],
];
export const modelo = (t: Tm): string => {
  const m = t.md ?? acha(t.k).md ?? '';
  return MODS.some((q) => q[0] === m) ? m : '';
};
/** Miniatura de cada modelo. */
export const Mini = ({ m }: { m: string }) => {
  const p = { fill: 'var(--pb)', stroke: 'var(--ln)', strokeWidth: 2 },
    f = { fill: 'var(--f)' },
    g = { fill: 'var(--g)' },
    d: Record<string, ReactNode> = {
      '': (
        <>
          <rect x="4" y="4" width="30" height="42" {...p} />
          <circle cx="60" cy="25" r="17" {...p} />
          <circle cx="60" cy="25" r="7" {...g} />
          <rect x="86" y="4" width="30" height="66" {...p} />
          <rect x="42" y="50" width="36" height="20" {...f} />
          <rect x="4" y="52" width="30" height="18" {...p} />
        </>
      ),
      manga: (
        <>
          <path d="M4 4H116V24L4 32z" {...p} />
          <path d="M4 37L50 34L42 70H4z" {...f} />
          <path d="M56 33L82 31L74 70H48z" {...p} />
          <path d="M88 31L116 29V70H80z" {...g} stroke="var(--ln)" strokeWidth="2" />
        </>
      ),
      bordo: (
        <>
          <path d="M4 10Q32 0 60 10V70Q32 60 4 70zM116 10Q88 0 60 10V70Q88 60 116 70z" {...p} />
          <path
            d="M14 24h34M14 34h34M14 44h26M72 24h34M72 34h20"
            stroke="var(--pd)"
            strokeWidth="2"
          />
          <circle cx="94" cy="48" r="8" {...f} />
        </>
      ),
      jornal: (
        <>
          <rect x="4" y="4" width="112" height="66" {...p} />
          <rect x="12" y="10" width="96" height="11" fill="var(--pt)" />
          <path d="M12 26H108" stroke="var(--pt)" strokeWidth="2" />
          {[12, 46, 80].map((x) => (
            <path
              key={x}
              d={`M${x} 34h26M${x} 42h26M${x} 50h26M${x} 58h20`}
              stroke="var(--pd)"
              strokeWidth="3"
            />
          ))}
        </>
      ),
      arena: (
        <>
          <rect x="4" y="4" width="112" height="66" {...p} />
          <path d="M10 10H66L62 18H10zM10 22H52L49 28H10z" {...f} />
          <path d="M10 32H40L37 37H10z" {...g} />
          <path d="M86 28L104 41L97 62H75L68 41z" fill="none" stroke="var(--g)" strokeWidth="3" />
          <rect x="10" y="46" width="42" height="16" fill="var(--p3)" />
        </>
      ),
      mapa: (
        <>
          <rect x="4" y="4" width="112" height="66" rx="8" {...p} />
          <path
            d="M16 52Q34 18 54 38T106 22"
            fill="none"
            stroke="var(--f)"
            strokeWidth="3"
            strokeDasharray="5 5"
          />
          {[
            [18, 50],
            [40, 30],
            [62, 42],
            [84, 34],
          ].map(([x, y]) => (
            <ellipse key={x} cx={x} cy={y} rx="9" ry="6" {...g} />
          ))}
          <path d="M100 16l10 10M110 16l-10 10" stroke="var(--f)" strokeWidth="4" />
        </>
      ),
      mural: (
        <>
          <rect x="4" y="4" width="112" height="66" fill="#8a5a34" />
          <g {...p}>
            <rect x="12" y="12" width="28" height="34" transform="rotate(-5 26 29)" />
            <rect x="48" y="10" width="28" height="24" transform="rotate(4 62 22)" />
            <rect x="82" y="14" width="26" height="40" transform="rotate(-3 95 34)" />
            <rect x="46" y="42" width="30" height="22" transform="rotate(-3 61 53)" />
          </g>
        </>
      ),
      arquivo: (
        <>
          <path d="M4 14H38L42 20H116V70H4z" {...p} />
          <path d="M50 12H78L82 20H46z" {...g} />
          {[32, 42, 52, 62].map((y, i) => (
            <g key={y}>
              <rect x="14" y={y} width="50" height="5" fill="var(--p3)" />
              <rect x="14" y={y} width={44 - i * 8} height="5" {...f} />
            </g>
          ))}
          <rect
            x="76"
            y="36"
            width="32"
            height="13"
            fill="none"
            stroke="var(--f)"
            strokeWidth="3"
            transform="rotate(-9 92 42)"
          />
        </>
      ),
      cartas: (
        <>
          {[-24, -12, 0, 12, 24].map((a, i) => (
            <rect
              key={a}
              x="48"
              y="8"
              width="24"
              height="36"
              rx="4"
              {...p}
              transform={`rotate(${a} 60 92)`}
              fill={i === 2 ? 'var(--g)' : 'var(--pb)'}
            />
          ))}
          <circle cx="38" cy="60" r="10" {...f} />
          <circle cx="60" cy="60" r="10" {...g} />
          <circle cx="82" cy="60" r="10" {...p} />
        </>
      ),
    };
  return (
    <svg viewBox="0 0 120 74" aria-hidden="true">
      {d[m]}
    </svg>
  );
};
/** O alto da folha, um por modelo. */
export function Topo({ m, s }: { m: string; s: S }) {
  const n = s.nome || 'Sem nome',
    mar = s.lado === 'm',
    val1 = mar ? patente(s).n : bl(s.rec),
    quem = s.epi ? `${n}, ${s.epi}` : n;
  if (!m || m === 'mural' || m === 'cartas') return null;
  if (m === 'manga')
    return (
      <header className="top tp-manga">
        <svg viewBox="-50 -50 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={`M0 ${-30 - ((i * 37) % 13)}L${-0.8 - ((i * 7) % 4) * 0.35} -120H${0.8 + ((i * 5) % 4) * 0.35}z`}
              transform={`rotate(${i * 6})`}
            />
          ))}
        </svg>
        <i>Capítulo {s.nv}</i>
        <b>{n}</b>
        {s.son && <q>{s.son}!</q>}
      </header>
    );
  if (m === 'bordo')
    return (
      <header className="top tp-bordo">
        <b>{mar ? 'Livro de ocorrências' : 'Diário de bordo'}</b>
        <span>
          {quem}. Página {s.nv} de 20.
        </span>
      </header>
    );
  if (m === 'jornal')
    return (
      <header className="top tp-jornal">
        <p>
          <span>Edição nº {s.nv}</span>
          <span>Notícia fresca, peixe nem tanto</span>
          <span>{mar ? 'Tiragem oficial' : 'Preço: ฿ 100'}</span>
        </p>
        <h1>Jornal das Marés</h1>
        <h2>
          {mar
            ? `${val1} ${n} assume o posto e avisa: “aqui não passa”`
            : s.rec > 0
              ? `Cabeça de ${quem} agora vale ${val1}`
              : `Quem é ${quem}? Ninguém sabe, ainda`}
        </h2>
      </header>
    );
  if (m === 'arena')
    return (
      <header className="top tp-arena">
        <span className="tpf">{s.img ? <img src={s.img} alt="" /> : n.slice(0, 1)}</span>
        <b>{n}</b>
        <i>Nível {s.nv}</i>
        <em>{val1}</em>
      </header>
    );
  if (m === 'mapa')
    return (
      <header className="top tp-mapa">
        <b>A rota de {n}</b>
        <span>{s.son || 'O tesouro está onde o mapa acaba'}</span>
      </header>
    );
  return (
    <header className="top tp-arquivo">
      <span>
        Processo {String(1000 + ((n.length * 7919 + s.nv * 131) % 9000))}.{' '}
        {mar ? 'Pessoal da casa' : 'Indivíduo procurado'}
      </span>
      <b>{quem}</b>
      <i>Confidencial</i>
    </header>
  );
}
const PR = ABS.map((_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return [Math.cos(a), Math.sin(a)] as const;
  }),
  pg = (r: (i: number) => number) =>
    PR.map(([x, y], i) => `${(150 + x * r(i)).toFixed(1)} ${(150 + y * r(i)).toFixed(1)}`).join(
      'L',
    );
const IL = [
  'M8 62Q4 44 24 40Q30 18 52 22Q72 6 84 28Q110 30 112 50Q116 66 92 68Q52 78 8 62z',
  'M10 56Q8 32 34 30Q48 10 66 24Q92 18 98 38Q118 46 108 62Q70 76 28 70Q12 68 10 56z',
  'M6 58Q14 38 32 42Q36 14 60 18Q80 20 82 36Q106 34 114 54Q110 70 66 72Q18 74 6 58z',
];
const NP = ['♠', '♥', '♦', '♣', '★'];
/** As cinco habilidades e o nível, no desenho do modelo. */
export function Hbs({
  m,
  s,
  ab,
  nv,
}: {
  m: string;
  s: S;
  ab: (k: (typeof ABS)[0]['k']) => void;
  nv: () => void;
}) {
  return (
    <section className={`hbs h-${m}`} aria-label="Habilidades">
      {m === 'arena' && (
        <svg viewBox="0 0 300 300" aria-hidden="true">
          {[100, 75, 50, 25].map((r) => (
            <path
              key={r}
              d={`M${pg(() => r)}z`}
              fill={r === 100 ? 'var(--p2)' : 'none'}
              stroke="var(--p3)"
              strokeWidth="2"
            />
          ))}
          {PR.map(([x, y], i) => (
            <path
              key={i}
              d={`M150 150L${150 + x * 100} ${150 + y * 100}`}
              stroke="var(--p3)"
              strokeWidth="2"
            />
          ))}
          <path
            d={`M${pg((i) => Math.min(100, Math.max(12, (val(s, ABS[i].k) / 20) * 100)))}z`}
            fill="var(--g)"
            fillOpacity=".55"
            stroke="var(--g)"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {m === 'mapa' && (
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M75 200C140 60 210 60 250 110S370 260 430 210S520 40 600 90S700 270 770 205S860 60 930 95"
            fill="none"
            stroke="var(--f)"
            strokeWidth="6"
            strokeDasharray="16 14"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {ABS.map((a, i) => (
        <button
          key={a.k}
          className={`hb hb${i}`}
          style={
            {
              '--v': Math.min(1, val(s, a.k) / 20),
              '--x': `${50 + PR[i][0] * 41}%`,
              '--y': `${50 + PR[i][1] * 40}%`,
            } as CSSProperties
          }
          onClick={() => ab(a.k)}
          aria-label={`${a.n} ${sn(md(s, a.k))}`}
        >
          {m === 'mapa' && (
            <svg viewBox="0 0 120 80" preserveAspectRatio="none" aria-hidden="true">
              <path d={IL[i % 3]} fill="var(--g)" stroke="var(--ln)" strokeWidth="3" />
            </svg>
          )}
          {m === 'cartas' && <u>{NP[i]}</u>}
          <small>{a.n}</small>
          <b>{sn(md(s, a.k))}</b>
          <i>{val(s, a.k)}</i>
        </button>
      ))}
      <button className="hbn" onClick={nv} aria-label={`Nível ${s.nv}`}>
        <small>Nível</small>
        <b>{s.nv}</b>
      </button>
    </section>
  );
}
