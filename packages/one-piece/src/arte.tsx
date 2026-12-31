/* Todos os desenhos: cena do fundo, navio, fruta, bandeira, leme e emblemas. Traço próprio. */
import { memo, useEffect, useRef, type ReactNode } from 'react';
import { mix } from './temas';
const R = (s: number) => {
    let a = (s * 2654435761) >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  n1 = (v: number) => v.toFixed(1),
  seq = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
export const semente = (t: string) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/* ---------- peças da cena ---------- */
const Nuvem = ({
  x,
  y,
  s,
  c,
  d,
  k = 1,
}: {
  x: number;
  y: number;
  s: number;
  c: string;
  d: string;
  k?: number;
}) => {
  const r = R(k * 97 + 3),
    b = seq(9, (i) => ({
      x: (i - 4) * 46 + r() * 16,
      r: 40 + Math.sin((i / 8) * 3.14) * 62 + r() * 18,
    }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {b.map((q, i) => (
        <circle key={i} cx={q.x} cy={-q.r * 0.55} r={q.r} fill={c} />
      ))}
      <rect x="-228" y="-30" width="456" height="34" rx="17" fill={c} />
      {b
        .filter((_, i) => i % 2)
        .map((q, i) => (
          <path
            key={i}
            d={`M${n1(q.x - q.r * 0.6)} ${n1(-q.r * 0.35)}a${n1(q.r * 0.62)} ${n1(q.r * 0.62)} 0 0 0 ${n1(q.r * 1.1)} 6`}
            fill="none"
            stroke={d}
            strokeWidth="7"
            strokeLinecap="round"
          />
        ))}
    </g>
  );
};
/** Faixa de onda com crista. */
const onda = (y: number, w: number, h: number, f: number) => {
  let d = `M${-w * 2 + f} ${y}`;
  for (let x = -2; x < 1600 / w + 3; x++)
    d += `c${n1(w * 0.28)} 0 ${n1(w * 0.36)} ${-h} ${n1(w * 0.62)} ${-h}c${n1(w * 0.14)} 0 ${n1(w * 0.2)} ${n1(h * 0.5)} ${n1(w * 0.08)} ${n1(h * 0.62)}c${n1(w * 0.05)} ${n1(h * 0.3)} ${n1(w * 0.2)} ${n1(h * 0.38)} ${n1(w * 0.3)} ${n1(h * 0.38)}`;
  return d + `V960H${-w * 2}z`;
};
const Mar = ({ y, c, e }: { y: number; c: [string, string, string]; e: string }) => (
  <>
    {[
      [y, 210, 22, 0, 0],
      [y + 74, 280, 34, 90, 1],
      [y + 168, 380, 46, 30, 2],
    ].map(([yy, w, h, f, i]) => (
      <g key={i} className={`ond o${i}`}>
        <path d={onda(yy, w, h, f)} fill={c[i]} />
        <path
          d={onda(yy, w, h, f)}
          fill="none"
          stroke={e}
          strokeWidth={5 + i * 2}
          opacity={0.85 - i * 0.12}
          strokeDasharray={`${w * 0.72} ${w * 0.62}`}
        />
      </g>
    ))}
  </>
);
/** Navio inteiro. m = de guerra. */
export const Navio = ({
  x,
  y,
  s,
  m,
  v,
  v2,
  cs,
  ln,
  bal = true,
}: {
  x: number;
  y: number;
  s: number;
  m?: boolean;
  v: string;
  v2: string;
  cs: string;
  ln: string;
  bal?: boolean;
}) => {
  const p = {
    stroke: ln,
    strokeWidth: 5,
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
  };
  const vela = (a: number, b: number, w: number, h: number, k: number) => (
    <g key={k}>
      <path
        d={`M${a - w / 2} ${b}q${w / 2} -10 ${w} 0q20 ${h / 2} -4 ${h}q${-w / 2} 16 ${-w + 8} 0q14 ${-h / 2} -4 ${-h}z`}
        fill={v}
        {...p}
      />
      {m ? (
        <path
          d={`M${a - w * 0.42} ${b + h * 0.36}q${w * 0.42} 9 ${w * 0.9} 0v${h * 0.26}q${-w * 0.45} 10 ${-w * 0.88} 0z`}
          fill={v2}
        />
      ) : (
        seq(3, (i) => (
          <path
            key={i}
            d={`M${a - w / 2 + (i + 0.5) * (w / 3.4)} ${b - 4}q14 ${h / 2} 0 ${h + 6}`}
            stroke={v2}
            strokeWidth="13"
            fill="none"
            opacity=".9"
          />
        ))
      )}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={bal ? 'bal' : ''}>
        <path d="M-88 10V-232M40 10V-272M150 10V-180" {...p} strokeWidth="9" />
        {vela(-88, -218, 128, 78, 1)}
        {vela(-88, -128, 150, 88, 2)}
        {vela(40, -258, 140, 84, 3)}
        {vela(40, -160, 170, 112, 4)}
        {vela(150, -168, 96, 96, 5)}
        <path
          d="M-88 -232l-46 -12l46 -16zM40 -272l-58 -14l58 -18z"
          fill={v2}
          {...p}
          strokeWidth="4"
        />
        <path d="M206 -6L300 -64" {...p} strokeWidth="9" />
        <path d="M160 -180L292 -62M-88 -232L-196 -44" {...p} strokeWidth="3" fill="none" />
        <path
          d={
            m
              ? 'M-208 -34H-126V2H176L236 -8C222 62 178 104 140 112H-146C-186 88 -206 26 -208 -34z'
              : 'M-214 -58H-134Q-128 -8 -96 0H168Q212 -4 238 -26C232 52 186 104 136 112H-138C-190 88 -212 10 -214 -58z'
          }
          fill={cs}
          {...p}
        />
        <path
          d="M-196 36Q0 62 226 26"
          stroke={m ? v2 : mix(cs, '#ffffff', 0.35)}
          strokeWidth="9"
          fill="none"
        />
        {seq(5, (i) => (
          <g key={i}>
            <rect x={-126 + i * 56} y="58" width="26" height="22" rx="3" fill={ln} />
            <path d={`M${-113 + i * 56} 69h-3`} stroke={mix(cs, '#ffffff', 0.5)} strokeWidth="6" />
          </g>
        ))}
        {m ? (
          <path d="M236 -10q30 -2 40 -22q-8 34 -34 44z" fill={v2} {...p} />
        ) : (
          <g fill={v2} {...p}>
            <circle cx="252" cy="-34" r="26" />
            <path d="M234 -52l-14 -20l26 6zM262 -58l18 -16l0 26z" />
            <circle cx="260" cy="-36" r="3" fill={ln} />
          </g>
        )}
      </g>
    </g>
  );
};
const Palma = ({ x, y, s, c, t }: { x: number; y: number; s: number; c: string; t: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0Q-14 -70 18 -138" stroke={t} strokeWidth="13" fill="none" strokeLinecap="round" />
    {[-165, -135, -100, -60, -25, 8].map((a) => (
      <path
        key={a}
        transform={`translate(18 -138) rotate(${a})`}
        d="M0 0Q44 -26 92 10Q46 4 0 0z"
        fill={c}
      />
    ))}
  </g>
);
const Pagode = ({
  x,
  y,
  s,
  c,
  d,
  n = 4,
}: {
  x: number;
  y: number;
  s: number;
  c: string;
  d: string;
  n?: number;
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {seq(n, (i) => {
      const w = 150 - i * 26,
        b = -i * 72;
      return (
        <g key={i}>
          <rect x={-w * 0.34} y={b - 60} width={w * 0.68} height="62" fill={d} />
          <path
            d={`M${-w * 0.78} ${b - 46}Q${-w * 0.4} ${b - 58} ${-w * 0.32} ${b - 86}H${w * 0.32}Q${w * 0.4} ${b - 58} ${w * 0.78} ${b - 46}q-14 -3 -20 8H${-w * 0.78 + 20}q-6 -11 -20 -8z`}
            fill={c}
          />
        </g>
      );
    })}
    <path d={`M0 ${-n * 72 - 10}V${-n * 72 - 70}`} stroke={c} strokeWidth="8" />
  </g>
);
const Forte = ({
  x,
  y,
  s,
  a,
  b,
  c,
  ln,
}: {
  x: number;
  y: number;
  s: number;
  a: string;
  b: string;
  c: string;
  ln: string;
}) => (
  <g
    transform={`translate(${x} ${y}) scale(${s})`}
    stroke={ln}
    strokeWidth="5"
    strokeLinejoin="round"
  >
    <path d="M-420 0V-120H-300V-160H-240V-120H240V-160H300V-120H420V0z" fill={a} />
    {seq(15, (i) => (
      <rect key={i} x={-412 + i * 57} y="-138" width="30" height="20" fill={a} />
    ))}
    <path d="M-190 -120V-270H190V-120z" fill={mix(a, b, 0.12)} />
    <path d="M-216 -262Q-190 -300 -150 -306H150Q190 -300 216 -262z" fill={b} />
    <path d="M-112 -306V-420H112V-306z" fill={a} />
    <path d="M-140 -414Q-100 -452 -84 -456H84Q100 -452 140 -414z" fill={b} />
    <path d="M-44 -456V-530H44V-456z" fill={a} />
    <path d="M-62 -526L0 -580L62 -526z" fill={b} />
    <path d="M0 -580V-670" strokeWidth="8" />
    <path d="M4 -668q50 -16 96 4v48q-46 -20 -96 -4z" fill={c} />
    {[-140, -70, 0, 70, 140].map((q) => (
      <rect key={q} x={q - 14} y="-222" width="28" height="56" rx="14" fill={ln} stroke="none" />
    ))}
    {[-60, 0, 60].map((q) => (
      <rect key={q} x={q - 11} y="-388" width="22" height="44" rx="11" fill={ln} stroke="none" />
    ))}
    <path d="M-54 0V-62Q0 -112 54 -62V0z" fill={ln} />
  </g>
);
const sol = (x: number, y: number, r: number, c: string, h: string, n = 18) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.7} fill={h} opacity=".35" />
    <g className="gir" style={{ transformOrigin: `${x}px ${y}px` }}>
      {seq(n, (i) => {
        const a = (i / n) * 6.283,
          b = a + 6.283 / n / 2.6,
          q = r * 1.16,
          w = r * (i % 2 ? 1.6 : 2.1);
        return (
          <path
            key={i}
            d={`M${n1(x + Math.cos(a) * q)} ${n1(y + Math.sin(a) * q)}L${n1(x + Math.cos((a + b) / 2) * w)} ${n1(y + Math.sin((a + b) / 2) * w)}L${n1(x + Math.cos(b) * q)} ${n1(y + Math.sin(b) * q)}z`}
            fill={c}
          />
        );
      })}
    </g>
    <circle cx={x} cy={y} r={r} fill={c} />
  </g>
);
const estrelas = (n: number, s: number, c = '#fff', h = 560) => {
  const r = R(s);
  return (
    <g fill={c}>
      {seq(n, (i) => (
        <circle
          key={i}
          cx={n1(r() * 1600)}
          cy={n1(r() * h)}
          r={n1(0.9 + r() * 2.4)}
          opacity={n1(0.4 + r() * 0.6)}
        />
      ))}
    </g>
  );
};
const G = ({ id, a, b, m }: { id: string; a: string; b: string; m?: string }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={a} />
        {m && <stop offset=".55" stopColor={m} />}
        <stop offset="1" stopColor={b} />
      </linearGradient>
    </defs>
    <rect width="1600" height="900" fill={`url(#${id})`} />
  </>
);
const morros = (y: number, c: string, s: number, h: number, w = 260) => {
  const r = R(s);
  let d = `M-60 ${y}`;
  for (let x = -60; x < 1700; x += w) {
    const q = h * (0.55 + r() * 0.75);
    d += `Q${n1(x + w * 0.5)} ${n1(y - q * 1.7)} ${x + w} ${y}`;
  }
  return <path d={d + 'V960H-60z'} fill={c} />;
};
const pontos = (id: string, c: string, p = 14, r = 4) => (
  <pattern id={id} width={p} height={p} patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
    <circle cx={p / 2} cy={p / 2} r={r} fill={c} />
  </pattern>
);
const quadros = (bg: string, a: string, b: string, c: string, ln: string, k: string) => (
  <>
    <defs>
      {pontos(k + 'p', ln, 13, 3)}
      <linearGradient id={k + 'g'} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#000" />
        <stop offset="1" stopColor="#fff" />
      </linearGradient>
      <mask id={k + 'm'}>
        <rect width="1600" height="900" fill={`url(#${k}g)`} />
      </mask>
    </defs>
    <rect width="1600" height="900" fill={bg} />
    <g stroke={ln} strokeWidth="9" strokeLinejoin="round">
      <path d="M-20 -20H700L560 420H-20z" fill={a} />
      <path d="M724 -20H1620V300L640 396z" fill={b} />
      <path d="M-20 446L552 446L430 920H-20z" fill={c} />
      <path d="M578 440L1090 384L1030 920H454z" fill={a} />
      <path d="M1114 382L1620 328V920H1054z" fill={b} />
    </g>
    <g fill={ln}>
      {seq(34, (i) => (
        <path
          key={i}
          d="M0 -90L-3 -900H5z"
          transform={`translate(300 190) rotate(${i * 10.6})`}
          opacity={i % 3 ? 0.16 : 0.32}
          clipPath="none"
        />
      ))}
    </g>
    <rect width="1600" height="900" fill={`url(#${k}p)`} mask={`url(#${k}m)`} opacity=".3" />
  </>
);
const tabuas = (a: string, b: string, l: string, h = 128) => {
  const r = R(21);
  return (
    <>
      {seq(8, (i) => (
        <g key={i}>
          <rect y={i * h} width="1600" height={h} fill={i % 2 ? a : b} />
          {seq(4, (j) => {
            const y = i * h + 20 + j * 28 + r() * 8;
            return (
              <path
                key={j}
                d={`M-10 ${n1(y)}q200 ${n1(-16 + r() * 32)} 420 0t420 ${n1(-6 + r() * 12)}t420 0t420 0`}
                stroke={l}
                strokeWidth="2.500"
                fill="none"
                opacity=".4"
              />
            );
          })}
          <path d={`M0 ${i * h}H1600`} stroke={l} strokeWidth="6" />
          <path d={`M${n1(300 + r() * 1000)} ${i * h}v${h}`} stroke={l} strokeWidth="6" />
        </g>
      ))}
    </>
  );
};
const CEN: Record<string, () => ReactNode> = {
  madrugada: () => (
    <>
      <G id="gmad" a="#050a14" b="#1f3448" m="#0d1a2b" />
      {estrelas(130, 33, '#c8d4e4', 480)}
      <circle cx="330" cy="210" r="88" fill="#d9d2b8" />
      <circle cx="330" cy="210" r="150" fill="#d9d2b8" opacity=".08" />
      <circle cx="300" cy="190" r="17" fill="#bdb69c" />
      <circle cx="362" cy="236" r="12" fill="#bdb69c" />
      <Nuvem x={1180} y={330} s={1.5} c="#132338" d="#1b2f48" k={4} />
      <Nuvem x={620} y={420} s={1.1} c="#101e31" d="#182a41" k={9} />
      <g transform="translate(1290 640)">
        <path d="M-210 0Q-150 -90 -70 -86L-40 -120H40L70 -86Q170 -70 220 0z" fill="#0a131f" />
        <path d="M-20 -118L-13 -300H13L20 -118z" fill="#1a2838" />
        <rect x="-20" y="-336" width="40" height="36" fill="#e8bf6a" />
        <path d="M-28 -336L0 -364L28 -336z" fill="#0a131f" />
        <g className="hol" style={{ transformOrigin: '0px -318px' }}>
          <path d="M0 -318L-1100 -470V-230z" fill="#e8bf6a" opacity=".12" />
        </g>
      </g>
      <Mar y={650} c={['#15283a', '#0f1f2f', '#091523']} e="#4a6a84" />
      <Navio x={620} y={640} s={0.7} v="#6e6a5e" v2="#565247" cs="#241a14" ln="#060b12" />
    </>
  ),
  breu: () => (
    <>
      <rect width="1600" height="900" fill="#000000" />
      <g fill="none" stroke="#1b1b1f" strokeWidth="3">
        {seq(9, (i) => (
          <path
            key={i}
            d={`M-40 ${520 + i * 46}q100 -26 200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0`}
            opacity={n1(1 - i * 0.09)}
          />
        ))}
      </g>
      <g transform="translate(1260 505)" fill="#0e0e10" stroke="#232328" strokeWidth="3">
        <path d="M-150 0H150L112 66H-108z" />
        <path d="M-6 0V-210M-6 -196Q92 -150 70 -36H-6M-14 -170Q-96 -120 -84 -36H-14" />
      </g>
    </>
  ),
  ceugrande: () => (
    <>
      <G id="gcgr" a="#010208" b="#0a1020" m="#04060f" />
      {estrelas(260, 71, '#9aa6bf', 600)}
      <path d="M-40 420Q500 120 1640 60V200Q620 240 -40 560z" fill="#8f9cc4" opacity=".05" />
      <Mar y={640} c={['#080d1a', '#050912', '#03060c']} e="#26304a" />
      <Navio x={1180} y={632} s={0.6} v="#20242f" v2="#191c26" cs="#0b0d13" ln="#04050a" />
    </>
  ),
  naufragio: () => (
    <>
      <G id="gnau" a="#041416" b="#010506" m="#020b0d" />
      {seq(5, (i) => (
        <path
          key={i}
          d={`M${260 + i * 260} -20L${120 + i * 310} 920H${230 + i * 316}L${320 + i * 262} -20z`}
          fill="#8fc4c0"
          opacity=".03"
        />
      ))}
      <g transform="translate(1080 720) rotate(-13)" stroke="#010506" strokeWidth="6">
        <path
          d="M-420 -40Q-300 -170 -180 -150H230Q330 -160 420 -230Q400 -40 270 90H-300Q-390 60 -420 -40z"
          fill="#0b1c1d"
        />
        <path d="M-60 -150V-430M-60 -400L160 -330L-60 -270" fill="#0e2223" />
        <path d="M170 -160L250 -390" />
        <g fill="#020809">
          {[-240, -120, 0, 120].map((x) => (
            <circle key={x} cx={x} cy="-44" r="24" />
          ))}
        </g>
        <path d="M-404 0H350M-370 44H310" stroke="#06100f" strokeWidth="8" />
      </g>
      <path d="M-20 830Q300 780 640 836T1240 820T1640 836V920H-20z" fill="#030b0c" />
      <g fill="none" stroke="#0f2b28" strokeWidth="12" strokeLinecap="round">
        {[90, 150, 460, 560, 1480].map((x, i) => (
          <path key={x} d={`M${x} 850q-26 -50 0 -100t0 ${-80 - i * 14}`} />
        ))}
      </g>
    </>
  ),
  cinza: () => (
    <>
      <G id="gciz" a="#030201" b="#2a0f06" m="#0c0504" />
      <path
        d="M-40 900V600L120 640L210 520L330 650L520 560L700 690L860 590L1040 680L1210 540L1330 640L1460 560L1640 650V900z"
        fill="#080403"
      />
      <g fill="#0d0605">
        {[180, 520, 930, 1290].map((x, i) => (
          <path
            key={x}
            d={`M${x} 860V${430 + i * 40}l16 -60l16 60V860zM${x + 8} ${560 + i * 20}l-70 -66l8 -10l66 50zM${x + 24} ${610 + i * 10}l60 -56l8 10l-60 66z`}
          />
        ))}
      </g>
      <g fill="#c2541f">
        {seq(46, (i) => {
          const r = R(i + 90);
          return (
            <circle
              key={i}
              cx={n1(r() * 1600)}
              cy={n1(700 + r() * 190)}
              r={n1(1.5 + r() * 4)}
              opacity={n1(0.2 + r() * 0.5)}
            />
          );
        })}
      </g>
    </>
  ),
  veludo: () => (
    <>
      <rect width="1600" height="900" fill="#060208" />
      {seq(17, (i) => (
        <path
          key={i}
          d={`M${i * 100 - 20} -10q26 460 -4 920h58q-22 -460 6 -920z`}
          fill="#1a0a1b"
          opacity={i % 2 ? 0.7 : 0.4}
        />
      ))}
      <path
        d="M-20 -20H1620V60Q1420 170 1210 70Q1010 180 800 70Q590 180 390 70Q180 170 -20 60z"
        fill="#1c0a1a"
        stroke="#4a3416"
        strokeWidth="5"
      />
      <ellipse
        cx="800"
        cy="860"
        rx="760"
        ry="150"
        fill="#0d0b0a"
        stroke="#2b1e12"
        strokeWidth="12"
      />
    </>
  ),
  vela: () => (
    <>
      <rect width="1600" height="900" fill="#040201" />
      <circle cx="1330" cy="430" r="520" fill="#c9802c" opacity=".045" />
      <circle cx="1330" cy="430" r="260" fill="#e09a3c" opacity=".07" />
      <g transform="translate(1330 560)" stroke="#040201" strokeWidth="5">
        <path d="M-40 230V0Q-20 -16 0 -6T40 0V230z" fill="#6f6247" />
        <path d="M-150 240H150Q120 286 0 286T-150 240z" fill="#2a1d10" />
        <path d="M0 -10V-34" stroke="#1a1008" strokeWidth="7" />
        <path d="M0 -150Q42 -76 0 -30Q-42 -76 0 -150z" fill="#d98a2e" stroke="none" />
        <path d="M0 -106Q18 -66 0 -36Q-18 -66 0 -106z" fill="#f3d38a" stroke="none" />
      </g>
      <path d="M-20 836H1620V920H-20z" fill="#0d0804" />
    </>
  ),
  silencio: () => (
    <>
      <G id="gsil" a="#010306" b="#081222" m="#03070f" />
      {estrelas(50, 44, '#7f90ab', 340)}
      <Forte x={800} y={650} s={0.8} a="#070d16" b="#0b1626" c="#0b1626" ln="#02050a" />
      <g fill="#8c7540">
        {[
          [640, 520],
          [962, 520],
        ].map(([x, y]) => (
          <rect key={x} x={x} y={y} width="10" height="16" opacity=".6" />
        ))}
      </g>
      <Mar y={670} c={['#070d18', '#040911', '#02050a']} e="#1c2b44" />
    </>
  ),
  nivelseis: () => (
    <>
      <rect width="1600" height="900" fill="#050607" />
      {seq(6, (i) => (
        <g key={i} transform={`translate(${i * 272 - 10} 0)`}>
          <path
            d="M10 920V300Q134 150 258 300V920z"
            fill="#020303"
            stroke="#14181b"
            strokeWidth="14"
          />
          {seq(6, (j) => (
            <path
              key={j}
              d={`M${46 + j * 36} ${[262, 232, 218, 218, 232, 262][j]}V920`}
              stroke="#171c20"
              strokeWidth="9"
            />
          ))}
          <path d="M10 560H258" stroke="#171c20" strokeWidth="11" />
        </g>
      ))}
      <path d="M-20 836H1620V920H-20z" fill="#08090b" />
    </>
  ),
  nanquim: () => quadros('#17171b', '#101014', '#1e1e23', '#141418', '#4a4a52', 'nq'),
  manga: () => quadros('#d9d9d6', '#ffffff', '#efefec', '#f8f8f5', '#0c0c0e', 'mg'),
  colorido: () => quadros('#22b5c9', '#ffd524', '#f0357c', '#7a4be0', '#171030', 'cl'),
  bordo: () => (
    <>
      {tabuas('#6b4226', '#5f3a20', '#33200f')}
      <circle cx="1330" cy="150" r="520" fill="#ffcf7a" opacity=".16" />
      <circle cx="1330" cy="150" r="260" fill="#ffdf9a" opacity=".2" />
      <g transform="translate(170 190)" stroke="#2a180a" strokeWidth="6">
        <circle r="120" fill="#c8963a" />
        <circle r="94" fill="#fbf1d6" />
        {seq(24, (i) => (
          <path
            key={i}
            d={`M0 -92V${i % 6 ? -80 : -68}`}
            transform={`rotate(${i * 15})`}
            strokeWidth="4"
          />
        ))}
        <path d="M0 -66L15 0L0 66L-15 0z" fill="#a8321f" transform="rotate(38)" />
        <circle r="9" fill="#2a180a" />
      </g>
      <g transform="translate(1400 690)">
        <circle r="104" fill="none" stroke="#33200f" strokeWidth="9" opacity=".4" />
        <circle cx="26" cy="-24" r="92" fill="#e8dcc0" stroke="#2a180a" strokeWidth="6" />
        <circle cx="26" cy="-24" r="70" fill="#4a2a14" />
        <path d="M112 -40q56 0 46 44q-10 30 -52 22" fill="none" stroke="#e8dcc0" strokeWidth="20" />
      </g>
      <g transform="translate(120 760) rotate(-28)">
        <path
          d="M0 0Q120 -50 330 -20Q200 30 0 0z"
          fill="#f4ead2"
          stroke="#2a180a"
          strokeWidth="5"
        />
        <path d="M-50 8L330 -20" stroke="#2a180a" strokeWidth="5" />
      </g>
    </>
  ),
  ocorrencia: () => (
    <>
      {tabuas('#30465f', '#293d55', '#152336')}
      <circle cx="1300" cy="120" r="480" fill="#bfe0ff" opacity=".12" />
      <g transform="translate(180 200)" stroke="#0f1c2c" strokeWidth="6">
        <path d="M-110 60Q-120 -20 -60 -40H60Q120 -20 110 60z" fill="#f3f6fa" />
        <path d="M-124 60H124Q80 96 0 96T-124 60z" fill="#122338" />
        <path d="M-86 -36Q0 -90 86 -36z" fill="#ffffff" />
        <path d="M0 -14v54M-22 18q0 26 22 26t22 -26M-14 -2h28" fill="none" stroke="#c9b06a" />
      </g>
      <g transform="translate(1410 720) rotate(14)">
        <rect
          x="-130"
          y="-86"
          width="260"
          height="172"
          fill="#f3f6fa"
          stroke="#0f1c2c"
          strokeWidth="5"
        />
        {seq(5, (i) => (
          <path
            key={i}
            d={`M-104 ${-54 + i * 26}h${200 - (i % 3) * 40}`}
            stroke="#7a90aa"
            strokeWidth="6"
          />
        ))}
      </g>
    </>
  ),
  gazeta: () => {
    const r = R(8),
      jn = (x: number, y: number, a: number, k: number) => (
        <g key={k} transform={`translate(${x} ${y}) rotate(${a})`}>
          <rect
            x="-240"
            y="-310"
            width="480"
            height="620"
            fill={['#efe9da', '#e4ddcc', '#f3eee1'][k % 3]}
            stroke="#6b665a"
            strokeWidth="3"
          />
          <path d="M-210 -270H210" stroke="#3a372f" strokeWidth="34" />
          <path d="M-210 -232H210" stroke="#3a372f" strokeWidth="4" />
          <rect x="-210" y="-210" width="200" height="150" fill="#a8a294" />
          {seq(26, (i) => (
            <path
              key={i}
              d={`M${i % 2 ? 10 : -210} ${(i % 2 ? -200 : -40) + Math.floor(i / 2) * 26}h${n1(150 + r() * 48)}`}
              stroke="#a09a8b"
              strokeWidth="7"
            />
          ))}
        </g>
      );
    return (
      <>
        <rect width="1600" height="900" fill="#9d9789" />
        {[
          [120, 240, -14],
          [520, 120, 8],
          [980, 260, -5],
          [1430, 180, 13],
          [280, 760, 9],
          [760, 720, -11],
          [1220, 800, 6],
          [1580, 700, -9],
        ].map(([x, y, a], k) => jn(x, y, a, k))}
      </>
    );
  },
  arena: () => (
    <>
      <G id="gare" a="#0b0316" b="#5a1140" m="#2a0c4a" />
      <g opacity=".5">
        {[260, 800, 1340].map((x, i) => (
          <path
            key={x}
            className="hol"
            style={{ transformOrigin: `${x}px -40px` }}
            d={`M${x} -40L${x - 230 + i * 30} 760H${x + 230 - i * 30}z`}
            fill={['#ff2e63', '#ffd23f', '#6a4bff'][i]}
            opacity=".22"
          />
        ))}
      </g>
      <g fill="#12061f">
        {seq(54, (i) => {
          const r = R(i + 3),
            x = i * 31,
            y = 560 + r() * 40;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="19" />
              <path d={`M${x - 28} 700V${n1(y + 34)}q28 -24 56 0V700z`} />
              {i % 5 === 0 && (
                <path
                  d={`M${x + 14} ${n1(y + 30)}l14 -74`}
                  stroke="#12061f"
                  strokeWidth="13"
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        })}
      </g>
      <path d="M200 680H1400L1720 920H-120z" fill="#3a1458" />
      <g stroke="#ff2e63" strokeWidth="5" opacity=".7">
        {seq(9, (i) => (
          <path key={i} d={`M${200 + i * 150} 680L${-120 + i * 230} 920`} />
        ))}
        <path d="M168 704H1432M100 756H1500M10 824H1590" />
      </g>
      <path d="M200 680H1400" stroke="#ffd23f" strokeWidth="8" />
    </>
  ),
  radar: () => (
    <>
      <rect width="1600" height="900" fill="#04140f" />
      <g stroke="#1fbf75" fill="none" opacity=".3" strokeWidth="2">
        {seq(21, (i) => (
          <path key={i} d={`M${i * 80} 0V900`} />
        ))}
        {seq(12, (i) => (
          <path key={i} d={`M0 ${i * 80}H1600`} />
        ))}
      </g>
      <g transform="translate(1180 470)">
        <g stroke="#1fbf75" fill="none" strokeWidth="4" opacity=".75">
          {[120, 240, 360, 480].map((r) => (
            <circle key={r} r={r} />
          ))}
          <path d="M-480 0H480M0 -480V480" />
        </g>
        <g className="gir">
          <path d="M0 0L480 0A480 480 0 0 0 340 -340z" fill="#1fbf75" opacity=".28" />
          <circle r="480" fill="none" stroke="none" />
        </g>
        {[
          [150, -90],
          [-210, 130],
          [300, 160],
          [-90, -290],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="10" fill="#c8f560" />
        ))}
      </g>
      <path
        d="M-20 700q120 -120 230 -40q60 -130 180 -40q90 20 60 130q-10 170 -470 170z"
        fill="#0c3b2a"
        stroke="#1fbf75"
        strokeWidth="4"
      />
    </>
  ),
  tesouro: () => (
    <>
      <rect width="1600" height="900" fill="#d9b270" />
      {seq(18, (i) => {
        const r = R(i + 60);
        return (
          <ellipse
            key={i}
            cx={n1(r() * 1600)}
            cy={n1(r() * 900)}
            rx={n1(60 + r() * 180)}
            ry={n1(40 + r() * 110)}
            fill="#a87434"
            opacity=".12"
          />
        );
      })}
      <g fill="#c49a58" stroke="#6b4420" strokeWidth="6" strokeLinejoin="round">
        <path d="M-30 520Q90 480 130 560Q230 540 250 640Q340 690 280 790Q290 880 160 930H-30z" />
        <path d="M1180 -30Q1200 90 1300 100Q1330 200 1440 180Q1500 260 1640 230V-30z" />
        <path d="M640 330Q650 260 730 270Q770 220 840 260Q910 250 910 320Q940 390 850 400Q760 430 700 400Q630 400 640 330z" />
      </g>
      <g fill="none" stroke="#6b4420" strokeWidth="5" opacity=".75">
        {[
          [70, 640],
          [140, 720],
          [1380, 80],
          [1490, 130],
          [740, 330],
        ].map(([x, y]) => (
          <path key={x} d={`M${x} ${y}l34 -56l34 56M${x + 40} ${y - 8}l22 -36l28 44`} />
        ))}
        {[
          [420, 200],
          [1060, 560],
          [520, 640],
          [1360, 480],
          [980, 160],
        ].map(([x, y]) => (
          <path key={x} d={`M${x} ${y}q18 -22 36 0t36 0t36 0`} />
        ))}
      </g>
      <path
        d="M250 600Q440 430 640 400M900 350Q1100 330 1180 640Q1250 760 1400 740"
        fill="none"
        stroke="#a3231b"
        strokeWidth="9"
        strokeDasharray="26 22"
      />
      <path
        d="M1420 700l70 76M1490 700l-70 76"
        stroke="#a3231b"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <g transform="translate(300 210)" stroke="#6b4420" strokeWidth="5">
        <circle r="96" fill="none" />
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M0 -132L17 -17L0 0z" transform={`rotate(${a})`} fill="#6b4420" />
        ))}
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M0 -132L-17 -17L0 0z" transform={`rotate(${a})`} fill="#f7e6bd" />
        ))}
      </g>
    </>
  ),
  taverna: () => (
    <>
      {tabuas('#7a4a28', '#6c4022', '#3a200e', 118)}
      <circle cx="1360" cy="120" r="420" fill="#ffca6a" opacity=".2" />
      <circle cx="180" cy="80" r="340" fill="#ffca6a" opacity=".16" />
      {[
        [1360, 0],
        [180, -40],
      ].map(([x, y]) => (
        <g
          key={x}
          className="hol"
          style={{ transformOrigin: `${x}px ${y}px` }}
          transform={`translate(${x} ${y})`}
          stroke="#23130a"
          strokeWidth="6"
        >
          <path d="M0 0V80" />
          <path d="M-34 96H34L44 190H-44z" fill="#ffd98a" />
          <path d="M-46 96L0 66L46 96zM-54 190H54V208H-54z" fill="#4a2a14" />
        </g>
      ))}
      <g transform="translate(0 760)">
        <rect x="-10" width="1620" height="160" fill="#4a2a14" />
        <rect x="-10" width="1620" height="26" fill="#8a5a30" />
        {[120, 190, 1290, 1380, 1460].map((x, i) => (
          <g key={x} transform={`translate(${x} 0)`} stroke="#23130a" strokeWidth="5">
            {i % 2 ? (
              <path
                d="M-15 0V-70Q-15 -86 -8 -92V-130H8V-92Q15 -86 15 -70V0z"
                fill={['#2f6b4a', '#7a2a2a'][i > 2 ? 1 : 0]}
              />
            ) : (
              <>
                <path d="M-26 0V-74H26V0z" fill="#e8a93a" />
                <path d="M-32 -70q6 -26 22 -18q12 -18 26 0q18 -4 16 18z" fill="#fff6e0" />
                <path d="M26 -58q26 0 26 24t-26 22" fill="none" strokeWidth="9" />
              </>
            )}
          </g>
        ))}
      </g>
    </>
  ),
  arquivo: () => (
    <>
      <rect width="1600" height="900" fill="#3b444d" />
      {seq(6, (i) => (
        <g key={i} transform={`translate(${i * 270 - 10} 0)`}>
          {seq(4, (j) => (
            <g key={j} transform={`translate(0 ${j * 228})`} stroke="#20262c" strokeWidth="5">
              <rect
                x="8"
                y="8"
                width="254"
                height="214"
                fill={(i + j) % 2 ? '#56616c' : '#4e5963'}
              />
              <rect x="86" y="44" width="98" height="44" fill="#f1e3c2" />
              <path d="M100 60h66M100 74h44" stroke="#6a5c48" strokeWidth="4" />
              <path d="M96 130q39 34 78 0" fill="none" strokeWidth="13" stroke="#20262c" />
            </g>
          ))}
        </g>
      ))}
      <path d="M0 0H1600V900H0z" fill="#10151a" opacity=".28" />
      <path d="M500 -40L200 940H1400L1080 -40z" fill="#fff3cf" opacity=".12" />
    </>
  ),
  cassino: () => (
    <>
      <defs>
        <radialGradient id="gcas" cx=".5" cy=".45" r=".8">
          <stop offset="0" stopColor="#1c8a5e" />
          <stop offset="1" stopColor="#063524" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#gcas)" />
      <g fill="none" stroke="#f0c247" opacity=".45">
        <path d="M-60 900Q800 260 1660 900" strokeWidth="8" />
        <path d="M-60 960Q800 320 1660 960" strokeWidth="3" />
      </g>
      {[
        [170, 210, -22, '♠', '#14231c'],
        [270, 240, -6, '♥', '#c8102e'],
        [1370, 180, 18, '♦', '#c8102e'],
        [1460, 250, 34, '♣', '#14231c'],
        [1240, 760, -12, '★', '#c8102e'],
      ].map(([x, y, a, t, c]) => (
        <g key={String(x)} transform={`translate(${x} ${y}) rotate(${a})`}>
          <rect
            x="-74"
            y="-106"
            width="148"
            height="212"
            rx="14"
            fill="#fffef8"
            stroke="#14231c"
            strokeWidth="5"
          />
          <text textAnchor="middle" y="34" fontSize="104" fill={c as string}>
            {t}
          </text>
        </g>
      ))}
      {[
        [120, 720, '#c8102e'],
        [220, 780, '#1b4f9c'],
        [150, 830, '#14231c'],
        [1480, 640, '#c8102e'],
        [1420, 720, '#f0c247'],
      ].map(([x, y, c]) => (
        <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
          <circle r="58" fill={c as string} stroke="#14231c" strokeWidth="5" />
          <circle r="46" fill="none" stroke="#fffef8" strokeWidth="13" strokeDasharray="18 18" />
          <circle r="29" fill="#fffef8" />
        </g>
      ))}
    </>
  ),
  mar: () => (
    <>
      <G id="gmar" a="#1c8fd6" b="#bfeeff" m="#5cc6f2" />
      {sol(1290, 170, 74, '#fff3b0', '#fff8d8')}
      <Nuvem x={320} y={500} s={1.7} c="#ffffff" d="#cfe9f7" k={2} />
      <Nuvem x={1080} y={540} s={1.25} c="#f3fbff" d="#c5e3f4" k={5} />
      <Nuvem x={760} y={210} s={0.7} c="#ffffff" d="#d6eefa" k={8} />
      <g transform="translate(1390 640)">
        <path
          d="M-190 0Q-150 -70 -90 -76Q-70 -150 -14 -140Q40 -190 90 -90Q160 -70 200 0z"
          fill="#3f9a5f"
        />
        <path d="M-190 0Q-60 -30 200 0z" fill="#f3dca0" />
        <Palma x={-60} y={-60} s={0.9} c="#2b7a48" t="#8a5a34" />
        <Palma x={70} y={-70} s={0.75} c="#2f8650" t="#8a5a34" />
      </g>
      <Mar y={640} c={['#2aa0d8', '#1784c2', '#0f69a6']} e="#eafaff" />
      <Navio x={610} y={620} s={0.86} v="#fffaf0" v2="#e8372c" cs="#b5713a" ln="#12202e" />
    </>
  ),
  poente: () => (
    <>
      <G id="gpoe" a="#6a1b4d" b="#ffd58a" m="#f2683c" />
      {sol(800, 560, 170, '#ffe9a8', '#ffcf6b', 26)}
      <Nuvem x={260} y={360} s={1.3} c="#f58a5a" d="#d65a48" k={3} />
      <Nuvem x={1330} y={300} s={1.5} c="#e8694f" d="#c24b4e" k={6} />
      <Nuvem x={980} y={160} s={0.7} c="#b83f5c" d="#96305a" k={9} />
      <path d="M640 640h320l-40 260h-240z" fill="#ffe2a0" opacity=".5" />
      <Mar y={650} c={['#c4445a', '#93295a', '#5f1a4a']} e="#ffd9a0" />
      <Navio x={1120} y={640} s={0.8} v="#5a1a3f" v2="#8a2a4c" cs="#35102a" ln="#220a1c" />
    </>
  ),
  ceu: () => (
    <>
      <G id="gceu" a="#2f8fe0" b="#eaf8ff" m="#8fd3ff" />
      {sol(300, 180, 70, '#fff6c0', '#ffffff')}
      <g>
        <path
          d="M880 520Q900 380 1010 372Q1090 280 1200 350Q1330 340 1350 470Q1400 560 1110 566Q900 570 880 520z"
          fill="#6fbf73"
        />
        <path d="M900 520Q1100 600 1350 500Q1290 640 1120 700Q960 640 900 520z" fill="#b98a58" />
        <g fill="#f4e6c8" stroke="#173a5c" strokeWidth="5">
          <path d="M1020 440V350H1160V440z" />
          <path d="M1000 356L1090 296L1180 356z" fill="#ff9f1c" />
          <path d="M1064 440v-46q26 -26 52 0v46z" fill="#173a5c" />
        </g>
        <path d="M1216 420Q1226 320 1206 250" stroke="#8a5a34" strokeWidth="14" fill="none" />
        <g fill="#4fa35a">
          <circle cx="1180" cy="236" r="44" />
          <circle cx="1230" cy="222" r="52" />
        </g>
      </g>
      <path
        d="M1110 560q-14 90 6 190q24 60 -10 150h70q24 -100 -8 -170q-20 -90 6 -176z"
        fill="#dff6ff"
        opacity=".9"
      />
      <Nuvem x={420} y={760} s={2.4} c="#ffffff" d="#cfeafb" k={4} />
      <Nuvem x={1160} y={850} s={2.7} c="#ffffff" d="#d5eefc" k={7} />
      <Nuvem x={130} y={930} s={2} c="#f4fbff" d="#c5e4f7" k={11} />
      <Nuvem x={760} y={930} s={2.2} c="#fbfeff" d="#cfe9fa" k={12} />
      <Navio x={520} y={640} s={0.6} v="#ffffff" v2="#ff9f1c" cs="#c98a4a" ln="#173a5c" />
    </>
  ),
  fundo: () => {
    const r = R(5);
    return (
      <>
        <G id="gfun" a="#1a8fb8" b="#03293f" m="#0b5c86" />
        {seq(6, (i) => (
          <path
            key={i}
            d={`M${200 + i * 230} -20L${40 + i * 290} 920H${200 + i * 300}L${280 + i * 230} -20z`}
            fill="#bff6ff"
            opacity=".07"
          />
        ))}
        <g opacity=".5">
          <circle cx="800" cy="760" r="430" fill="#2ee6c8" opacity=".18" />
          <circle cx="800" cy="760" r="430" fill="none" stroke="#c8fff4" strokeWidth="6" />
        </g>
        <g fill="#0a4263">
          <path d="M560 760V560l50 -60l50 60v200zM700 760V470l70 -110l70 110v290zM880 760V600l44 -50l44 50v160z" />
          {[610, 770, 924].map((x) => (
            <circle key={x} cx={x} cy={x === 770 ? 440 : 600} r="11" fill="#ffe48a" />
          ))}
        </g>
        {seq(26, (i) => {
          const x = i * 66 - 20 + r() * 30,
            h = 60 + r() * 170,
            c = ['#ff5d8f', '#ff9f6b', '#c56bff', '#2ec4b6'][i % 4];
          return i % 3 ? (
            <path
              key={i}
              d={`M${n1(x)} 920Q${n1(x - 26)} ${n1(880 - h * 0.4)} ${n1(x + 6)} ${n1(900 - h)}M${n1(x)} 900Q${n1(x + 46)} ${n1(860 - h * 0.3)} ${n1(x + 38)} ${n1(890 - h * 0.7)}M${n1(x - 4)} 900Q${n1(x - 46)} ${n1(870 - h * 0.2)} ${n1(x - 40)} ${n1(890 - h * 0.6)}`}
              stroke={c}
              strokeWidth="17"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <path
              key={i}
              d={`M${n1(x)} 920q-20 -${n1(h * 0.4)} 4 -${n1(h * 0.8)}t6 -${n1(h * 0.6)}`}
              stroke="#1f8f6a"
              strokeWidth="13"
              strokeLinecap="round"
              fill="none"
            />
          );
        })}
        <g className="nada">
          <path d="M180 330q90 -90 220 -10l60 -46v110l-60 -40q-130 80 -220 -14z" fill="#0c3a5c" />
          <circle cx="226" cy="318" r="7" fill="#bff6ff" />
        </g>
        <g className="nada n2" fill="#ffcf6b">
          {seq(7, (i) => (
            <path
              key={i}
              d={`M${1060 + (i % 4) * 74} ${230 + i * 26}q22 -16 44 0l16 -11v24l-16 -10q-22 14 -44 -3z`}
            />
          ))}
        </g>
      </>
    );
  },
  deserto: () => (
    <>
      <G id="gdes" a="#e8803a" b="#fff0c0" m="#f7c46a" />
      {sol(1210, 210, 96, '#fff7da', '#fff0b8', 22)}
      <g fill="#c98f4a">
        <path d="M180 600V430h50v-50h60v50h60v-90q40 -56 80 0v90h60v-40h60v210z" />
        <path d="M620 600V500q50 -70 100 0v100zM790 600V470h40v130z" />
      </g>
      <g fill="#8a5a34">
        {[210, 262, 316, 386, 420, 470, 520].map((x) => (
          <rect key={x} x={x} y={500} width="14" height="26" rx="7" />
        ))}
      </g>
      {morros(640, '#e8b062', 3, 70, 420)}
      {morros(740, '#d8954a', 8, 90, 560)}
      <path d="M-60 800Q320 660 760 800T1700 760V960H-60z" fill="#c07a38" />
      <g stroke="#a8632c" strokeWidth="4" fill="none" opacity=".6">
        {seq(7, (i) => (
          <path key={i} d={`M${60 + i * 220} ${850 + (i % 3) * 14}q60 -22 120 0t120 0`} />
        ))}
      </g>
      <g transform="translate(1230 720)" fill="#6a3f1c">
        <path d="M-8 0V-120q8 -14 16 0V0zM8 -50h26v-40q7 -10 14 0v54H8zM-8 -30h-26v-34q-7 -10 -14 0v48h40z" />
      </g>
    </>
  ),
  inverno: () => (
    <>
      <G id="ginv" a="#7088b8" b="#f6f8ff" m="#b9c9e6" />
      {[
        [170, 210, 130],
        [430, 130, 150],
        [760, 60, 170],
        [1110, 150, 150],
        [1400, 230, 130],
      ].map(([x, y, w], i) => (
        <g key={i}>
          <path
            d={`M${x - w * 0.56} 900Q${x - w * 0.42} ${y + 220} ${x - w * 0.5} ${y + 24}Q${x} ${y - 34} ${x + w * 0.5} ${y + 24}Q${x + w * 0.42} ${y + 220} ${x + w * 0.56} 900z`}
            fill={i % 2 ? '#8b97bd' : '#7a86ae'}
          />
          <path
            d={`M${x - w * 0.5} ${y + 24}Q${x} ${y - 34} ${x + w * 0.5} ${y + 24}q-10 40 -24 20q-14 44 -34 8q-18 50 -36 6q-16 34 -32 -6q-14 30 -24 -28z`}
            fill="#fff"
          />
        </g>
      ))}
      <g transform="translate(760 62) scale(.42)" stroke="#23263f" strokeWidth="6">
        <path d="M-130 0V-130H-70V-190H70V-130H130V0z" fill="#59608a" />
        <path
          d="M-150 -124L-100 -200L-50 -124zM50 -124L100 -200L150 -124zM-60 -186L0 -290L60 -186z"
          fill="#d6336c"
        />
      </g>
      {morros(700, '#dfe6f7', 4, 90, 380)}
      {morros(800, '#ffffff', 9, 70, 520)}
      {[90, 260, 1240, 1420, 1540].map((x, i) => (
        <g key={x} transform={`translate(${x} ${770 + (i % 2) * 40}) scale(${1 + (i % 3) * 0.25})`}>
          <rect x="-7" y="-20" width="14" height="34" fill="#5a4640" />
          {[0, 1, 2].map((q) => (
            <path
              key={q}
              d={`M${-52 + q * 11} ${-14 - q * 40}L0 ${-92 - q * 40}L${52 - q * 11} ${-14 - q * 40}z`}
              fill="#34546a"
            />
          ))}
          <path d="M-30 -94L0 -172L30 -94q-14 12 -30 0q-16 12 -30 0z" fill="#fff" />
        </g>
      ))}
    </>
  ),
  cerejeira: () => (
    <>
      <G id="gcer" a="#1c1038" b="#e88aa8" m="#6a3472" />
      {estrelas(90, 4)}
      <circle cx="1140" cy="250" r="150" fill="#ffeccf" />
      <circle cx="1140" cy="250" r="200" fill="#ffeccf" opacity=".18" />
      <path d="M420 640L760 190Q800 160 840 190L1180 640z" fill="#4a2a66" />
      <path
        d="M690 284L760 190Q800 160 840 190L912 288q-26 30 -44 -4q-20 48 -44 2q-22 40 -42 -4q-24 38 -40 2q-24 34 -52 0z"
        fill="#fff0f5"
      />
      {morros(690, '#3a1f52', 6, 60, 330)}
      <Pagode x={1330} y={730} s={1.05} c="#8a1438" d="#f7d9c8" n={5} />
      <Pagode x={1080} y={740} s={0.62} c="#6a1034" d="#e8c4b8" n={3} />
      {morros(790, '#24123a', 2, 50, 480)}
      <g>
        <path
          d="M-40 900Q90 700 150 470Q170 380 120 300M150 500Q260 430 330 440M140 590Q40 520 -20 520"
          stroke="#2a1230"
          strokeWidth="36"
          fill="none"
          strokeLinecap="round"
        />
        {seq(22, (i) => {
          const r = R(i + 40);
          return (
            <circle
              key={i}
              cx={n1(-20 + r() * 420)}
              cy={n1(210 + r() * 270)}
              r={n1(38 + r() * 46)}
              fill={['#f7a6c1', '#ffc6d8', '#ec86aa'][i % 3]}
            />
          );
        })}
      </g>
    </>
  ),
  fantasma: () => (
    <>
      <G id="gfan" a="#0e1226" b="#7f96a8" m="#35415f" />
      {estrelas(40, 9, '#c8d8e8', 300)}
      <circle cx="1180" cy="210" r="92" fill="#dff7ec" />
      <circle cx="1150" cy="190" r="20" fill="#bfe0d2" />
      <circle cx="1212" cy="236" r="13" fill="#bfe0d2" />
      <g opacity=".9">
        <path
          d="M250 640q40 -160 20 -300q70 60 60 170q60 -80 50 -190q80 90 60 320z"
          fill="#1c2440"
        />
        <path
          d="M330 470q-60 -20 -90 20M390 420q60 -30 90 10"
          stroke="#1c2440"
          strokeWidth="13"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      <Mar y={660} c={['#3f5270', '#2b3a58', '#1a2440']} e="#9bf0d0" />
      <Navio x={880} y={640} s={1.02} v="#8fa39f" v2="#4b5a68" cs="#2c2f40" ln="#0e1226" />
      <g fill="#dfe9ee">
        {[
          [200, 640, 620, 60],
          [1240, 700, 760, 70],
          [640, 820, 900, 80],
        ].map(([x, y, w, h], i) => (
          <ellipse key={i} className={`nev v${i}`} cx={x} cy={y} rx={w} ry={h} opacity=".28" />
        ))}
      </g>
    </>
  ),
  festa: () => (
    <>
      <G id="gfes" a="#0a0628" b="#7a2a8a" m="#2b1466" />
      {estrelas(110, 12)}
      {[
        [300, 210, '#ffcf33'],
        [1290, 170, '#ff5da2'],
        [1010, 100, '#5ee6ff'],
      ].map(([x, y, c], i) => (
        <g
          key={i}
          stroke={c as string}
          strokeWidth="6"
          strokeLinecap="round"
          className={`fog f${i}`}
          style={{ transformOrigin: `${x}px ${y}px` }}
        >
          {seq(18, (q) => {
            const a = q * 0.349,
              z = q % 2 ? 100 : 136;
            return (
              <path
                key={q}
                d={`M${n1(+x + Math.cos(a) * 34)} ${n1(+y + Math.sin(a) * 34)}L${n1(+x + Math.cos(a) * z)} ${n1(+y + Math.sin(a) * z)}`}
              />
            );
          })}
        </g>
      ))}
      <g stroke="#24103f" strokeWidth="5">
        <path d="M700 690V400Q800 260 900 400V690z" fill="#ffcf33" />
        <path d="M670 410Q800 210 930 410Q800 350 670 410z" fill="#e0218a" />
        <path d="M800 280V200" />
        <circle cx="800" cy="186" r="22" fill="#fff3b0" />
        {seq(12, (i) => (
          <circle
            key={i}
            cx={736 + (i % 4) * 43}
            cy={450 + Math.floor(i / 4) * 66}
            r="15"
            fill="#fff8e0"
            stroke="none"
          />
        ))}
      </g>
      {seq(15, (i) => {
        const r = R(i + 3),
          h = 120 + r() * 210,
          x = i * 112 - 30;
        if (x > 600 && x < 880) return null;
        return (
          <g key={i}>
            <rect
              x={x}
              y={690 - h}
              width="98"
              height={h}
              fill={['#3b1a78', '#52208a', '#2b1260'][i % 3]}
            />
            {seq(Math.floor(h / 44) * 3, (q) => (
              <rect
                key={q}
                x={x + 12 + (q % 3) * 28}
                y={704 - h + Math.floor(q / 3) * 42}
                width="15"
                height="20"
                fill={r() > 0.35 ? '#ffd76b' : '#6a3aa8'}
              />
            ))}
          </g>
        );
      })}
      <path d="M-20 620Q400 720 800 610T1640 640" stroke="#24103f" strokeWidth="4" fill="none" />
      {seq(16, (i) => (
        <circle
          key={i}
          cx={40 + i * 104}
          cy={650 + Math.sin(i * 1.1) * 26}
          r="14"
          fill={['#ff5da2', '#ffcf33', '#5ee6ff'][i % 3]}
        />
      ))}
      <Mar y={700} c={['#5a2a9a', '#3d1a78', '#260f56']} e="#ffcf33" />
    </>
  ),
  vulcao: () => (
    <>
      <G id="gvul" a="#14060c" b="#e8542a" m="#5a1620" />
      <Nuvem x={800} y={250} s={2.1} c="#3a1a22" d="#5e2a2c" k={6} />
      <Nuvem x={560} y={180} s={1.2} c="#2a1218" d="#4a2024" k={2} />
      <path d="M330 720L690 280q110 40 220 0L1290 720z" fill="#2c0d14" />
      <path
        d="M690 280q110 40 220 0q-30 70 -60 40q-6 120 -44 60q-10 170 -40 70q-26 60 -34 -60q-26 30 -42 -110z"
        fill="#ff8a2a"
      />
      <path
        d="M760 320q16 260 -30 400M836 330q-6 200 60 390"
        stroke="#ffc04a"
        strokeWidth="15"
        fill="none"
        strokeLinecap="round"
      />
      {morros(740, '#3d121a', 5, 70, 300)}
      <path d="M-60 770Q300 720 700 780T1700 750V960H-60z" fill="#ff6a1c" />
      <path d="M-60 800Q300 760 720 812T1700 790V960H-60z" fill="#ffb52e" opacity=".55" />
      {seq(9, (i) => (
        <path
          key={i}
          d={`M${i * 190 - 40} 900q20 -${60 + ((i * 37) % 60)} 90 -${70 + ((i * 53) % 50)}q50 30 80 ${110}z`}
          fill="#22090e"
        />
      ))}
    </>
  ),
  selva: () => (
    <>
      <G id="gsel" a="#2f8a5a" b="#e8f7b8" m="#8fd07a" />
      {sol(1150, 170, 80, '#fff8c0', '#fbffd8')}
      <g opacity=".55">
        {[120, 420, 700, 1010, 1330, 1540].map((x, i) => (
          <g key={x}>
            <rect x={x - 34} y="180" width="68" height="720" fill="#3f8a58" />
            <circle cx={x} cy={170 + (i % 2) * 50} r="170" fill="#4fa368" />
          </g>
        ))}
      </g>
      {[
        [250, 90],
        [1390, 110],
        [860, 60],
      ].map(([x, w], i) => (
        <g key={i}>
          <path
            d={`M${x - w} 920Q${x - w * 0.5} 600 ${x - w * 0.6} 120H${x + w * 0.6}Q${x + w * 0.5} 600 ${x + w} 920z`}
            fill={i === 2 ? '#4f6a3a' : '#5a4a2c'}
          />
          <path
            d={`M${x - w * 0.2} 860Q${x} 560 ${x - w * 0.1} 160M${x + w * 0.3} 880Q${x + w * 0.2} 540 ${x + w * 0.3} 180`}
            stroke="#3c321c"
            strokeWidth="9"
            fill="none"
          />
          {seq(7, (q) => (
            <circle
              key={q}
              cx={x - 230 + q * 78}
              cy={90 + (q % 2) * 56}
              r="104"
              fill={['#2f7a48', '#3a8f52', '#286a40'][q % 3]}
            />
          ))}
        </g>
      ))}
      {morros(800, '#2b6b3f', 7, 60, 240)}
      {seq(16, (i) => (
        <g key={i} transform={`translate(${i * 108} ${880 + (i % 3) * 12})`}>
          {[-70, -40, -10, 20, 50].map((a) => (
            <path
              key={a}
              transform={`rotate(${a})`}
              d="M0 0Q-26 -70 0 -140Q26 -70 0 0z"
              fill={i % 2 ? '#1f5533' : '#266441'}
            />
          ))}
        </g>
      ))}
    </>
  ),
  carta: () => {
    const rosa = (x: number, y: number, s: number) => (
      <g stroke="#a88a56" fill="none" strokeWidth="2.500">
        {seq(32, (i) => {
          const a = (i * Math.PI) / 16;
          return (
            <path
              key={i}
              d={`M${n1(x + Math.cos(a) * s)} ${n1(y + Math.sin(a) * s)}L${n1(x + Math.cos(a) * 1900)} ${n1(y + Math.sin(a) * 1900)}`}
              opacity={i % 4 ? 0.28 : 0.6}
            />
          );
        })}
        <circle cx={x} cy={y} r={s} />
        <circle cx={x} cy={y} r={s * 0.86} />
        {seq(8, (i) => {
          const a = (i * Math.PI) / 4 - 1.571,
            q = i % 2 ? s * 0.6 : s * 1.05;
          return (
            <path
              key={i}
              d={`M${n1(x + Math.cos(a) * q)} ${n1(y + Math.sin(a) * q)}L${n1(x + Math.cos(a + 0.39) * s * 0.24)} ${n1(y + Math.sin(a + 0.39) * s * 0.24)}L${x} ${y}z`}
              fill="#a4261d"
              stroke="none"
            />
          );
        })}
      </g>
    );
    return (
      <>
        <rect width="1600" height="900" fill="#e3cd9c" />
        {rosa(1230, 250, 120)}
        {rosa(260, 720, 80)}
        {[
          [430, 210, 1.2, 3],
          [860, 560, 1.5, 8],
          [1360, 700, 1, 12],
          [180, 380, 0.7, 5],
        ].map(([x, y, s, k], i) => {
          const r = R(k),
            p = seq(14, (q) => {
              const a = (q / 14) * 6.283,
                z = (70 + r() * 56) * s;
              return `${n1(x + Math.cos(a) * z * 1.4)} ${n1(y + Math.sin(a) * z)}`;
            });
          return (
            <g key={i}>
              <path
                d={`M${p.join('L')}z`}
                fill="#c9ab6c"
                stroke="#6b4a22"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {seq(3, (q) => (
                <path
                  key={q}
                  d={`M${x - 46 + q * 34} ${y + 16}l20 -38l20 38`}
                  fill="none"
                  stroke="#6b4a22"
                  strokeWidth="4"
                />
              ))}
            </g>
          );
        })}
        <path
          d="M470 280Q600 420 800 510T1300 660"
          fill="none"
          stroke="#a4261d"
          strokeWidth="7"
          strokeDasharray="4 22"
          strokeLinecap="round"
        />
        <path
          d="M1330 676l44 44m0 -44l-44 44"
          stroke="#a4261d"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <Navio x={640} y={730} s={0.42} v="#f3e3bb" v2="#a4261d" cs="#8a6232" ln="#4a3014" />
      </>
    );
  },
  quartel: () => (
    <>
      <G id="gqua" a="#1f86d0" b="#e4f7ff" m="#79c8f2" />
      <Nuvem x={230} y={420} s={1.6} c="#ffffff" d="#cfe9f7" k={3} />
      <Nuvem x={1400} y={360} s={1.4} c="#ffffff" d="#cfe9f7" k={7} />
      <path d="M330 660Q360 500 520 480H1080Q1240 500 1270 660z" fill="#b8c6cf" />
      <Forte x={800} y={560} s={0.8} a="#ffffff" b="#1455b8" c="#ffffff" ln="#0b2447" />
      <path
        d="M220 700Q220 560 420 570Q330 620 350 700zM1380 700Q1380 560 1180 570Q1270 620 1250 700z"
        fill="#dfe8ee"
        stroke="#0b2447"
        strokeWidth="5"
      />
      <Mar y={680} c={['#3a9fdc', '#2182c6', '#1263a4']} e="#ffffff" />
      <Navio x={330} y={690} s={0.62} m v="#ffffff" v2="#1455b8" cs="#e8eef4" ln="#0b2447" />
      <Navio x={1290} y={710} s={0.74} m v="#ffffff" v2="#1455b8" cs="#e8eef4" ln="#0b2447" />
    </>
  ),
  patrulha: () => (
    <>
      <G id="gpat" a="#050b1c" b="#2f4a78" m="#10234a" />
      {estrelas(60, 21, '#d8e6ff', 360)}
      <Nuvem x={1200} y={260} s={1.6} c="#1a2c54" d="#2a4274" k={4} />
      <Nuvem x={320} y={220} s={1.4} c="#162649" d="#26396a" k={8} />
      <g className="hol" style={{ transformOrigin: '560px 440px' }}>
        <path d="M560 440L1720 90V520z" fill="#fff3b8" opacity=".28" />
      </g>
      <g className="hol h2" style={{ transformOrigin: '560px 440px' }}>
        <path d="M560 440L-160 180V560z" fill="#fff3b8" opacity=".14" />
      </g>
      <Mar y={650} c={['#1b3868', '#122a54', '#0a1b3c']} e="#7fa8e8" />
      <Navio x={620} y={640} s={1} m v="#c8d6ea" v2="#1d63d8" cs="#8696b0" ln="#060d20" />
      <circle cx="560" cy="440" r="15" fill="#fffbe0" />
    </>
  ),
  parada: () => (
    <>
      <G id="gpar" a="#3f9fe0" b="#f4fbff" m="#a9dcff" />
      {sol(260, 170, 66, '#fff6c8', '#ffffff')}
      <Nuvem x={1180} y={330} s={1.4} c="#ffffff" d="#d5eaf7" k={5} />
      <Forte x={800} y={690} s={0.94} a="#fbfdff" b="#1f6fc9" c="#c1272d" ln="#102a4c" />
      {[120, 340, 1260, 1480].map((x, i) => (
        <g key={x} stroke="#102a4c" strokeWidth="5">
          <path d={`M${x} 860V360`} strokeWidth="11" />
          <path
            className="ban"
            d={`M${x + 6} 370q50 -20 96 6q46 22 86 0v110q-44 22 -90 0q-44 -24 -92 -6z`}
            fill={i % 2 ? '#c1272d' : '#1f6fc9'}
          />
          <circle cx={x} cy="352" r="13" fill="#f2b632" />
        </g>
      ))}
      <path d="M-20 780H1620V920H-20z" fill="#dbe6ee" />
      <path d="M-20 780H1620" stroke="#102a4c" strokeWidth="5" />
      {seq(22, (i) => (
        <g key={i} transform={`translate(${i * 76 + 10} 806)`}>
          <rect
            x="-17"
            y="0"
            width="34"
            height="52"
            rx="8"
            fill="#ffffff"
            stroke="#102a4c"
            strokeWidth="4"
          />
          <path d="M-17 14h34" stroke="#1f6fc9" strokeWidth="8" />
          <circle
            cy="-15"
            r="14"
            fill={['#e0a878', '#8a5a3a', '#f2cba8'][i % 3]}
            stroke="#102a4c"
            strokeWidth="4"
          />
          <path d="M-19 -19q19 -26 38 0z" fill="#fff" stroke="#102a4c" strokeWidth="4" />
        </g>
      ))}
    </>
  ),
  execucao: () => (
    <>
      <G id="gexe" a="#2a0c1c" b="#f29a5a" m="#a03038" />
      <Nuvem x={330} y={330} s={1.7} c="#7a2836" d="#a03c40" k={3} />
      <Nuvem x={1250} y={290} s={1.9} c="#6a2234" d="#93343e" k={6} />
      <circle cx="800" cy="430" r="120" fill="#ffd08a" />
      <Forte x={1240} y={690} s={0.66} a="#5a3444" b="#22183a" c="#e8a33a" ln="#1b1022" />
      <Forte x={330} y={690} s={0.5} a="#4c2c3e" b="#1e1634" c="#e8a33a" ln="#1b1022" />
      <g stroke="#140c1c" strokeWidth="7" fill="#2a1a2c">
        <path d="M690 760L730 360H870L910 760z" />
        <path d="M716 500h168M704 620h192M730 360L884 620M870 360L704 620" fill="none" />
        <path d="M690 360H910V330H690z" />
      </g>
      <path d="M-20 750H1620V920H-20z" fill="#1b1022" />
      {seq(46, (i) => (
        <circle
          key={i}
          cx={i * 36}
          cy={752 + ((i * 29) % 26)}
          r="19"
          fill={i % 2 ? '#261630' : '#1b1022'}
        />
      ))}
      {seq(12, (i) => (
        <path
          key={i}
          d={`M${60 + i * 136} 760V${640 + ((i * 47) % 50)}`}
          stroke="#120a18"
          strokeWidth="6"
        />
      ))}
    </>
  ),
};
export const Fundo = memo(({ k, img }: { k: string; img?: string }) =>
  img ? (
    <div className="fun">
      <img src={img} alt="" />
    </div>
  ) : (
    <div className="fun">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {(CEN[k] ?? CEN.mar)()}
      </svg>
    </div>
  ),
);
/* ---------- a fruta ---------- */
const FORMA = [
  'M50 18C76 14 90 36 86 60C82 84 64 94 50 94S18 84 14 60C10 36 24 14 50 18z',
  'M50 16C62 16 62 34 70 44C90 62 80 94 50 94S10 62 30 44C38 34 38 16 50 16z',
  'M20 34C34 12 66 12 80 34C94 58 76 82 50 95C24 82 6 58 20 34z',
  'M26 24C40 14 62 14 74 24C88 40 84 78 70 90C58 97 42 97 30 90C16 78 12 40 26 24z',
  'M16 42C14 22 40 14 50 24C60 14 86 22 84 42C90 70 70 92 50 92S10 70 16 42z',
];
/** Desenha uma fruta a partir do nome. Cada nome dá sempre a mesma. */
export const Fruta = ({
  n,
  c,
  s = 160,
  cl = '',
}: {
  n: string;
  c: [string, string];
  s?: number;
  cl?: string;
}) => {
  const k = semente(n),
    r = R(k),
    f = k % (FORMA.length + 1),
    id = `fr${k}`,
    ln = mix(c[0], '#000000', 0.62),
    esp = (x: number, y: number, q: number, d: number) => {
      let p = `M${n1(x)} ${n1(y)}`;
      for (let a = 0; a < 5.4; a += 0.45) {
        const z = (a / 5.4) * q;
        p += `L${n1(x + Math.cos(a * 2 * d) * z)} ${n1(y + Math.sin(a * 2 * d) * z)}`;
      }
      return p;
    };
  const pts = seq(
    f === 5 ? 1 : 9 + (k % 4),
    (i) =>
      [
        22 + (i % 3) * 28 + r() * 8,
        30 + Math.floor(i / 3) * 21 + r() * 6,
        9 + r() * 5,
        r() > 0.5 ? 1 : -1,
      ] as const,
  );
  const folha = (
    <g stroke={ln} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M50 22Q46 10 54 3" fill="none" strokeWidth="4.500" />
      {k % 3 === 0 ? (
        <path d="M51 14Q66 -2 84 8Q70 22 51 14z" fill="#5aa84a" />
      ) : k % 3 === 1 ? (
        [-60, -25, 10, 45].map((a) => (
          <path
            key={a}
            transform={`rotate(${a} 50 20)`}
            d="M50 20Q42 6 50 -8Q58 6 50 20z"
            fill="#4c9a52"
          />
        ))
      ) : (
        <path d="M50 16Q30 2 18 12Q32 26 50 16zM52 14Q62 0 78 6Q68 20 52 14z" fill="#6ab04c" />
      )}
    </g>
  );
  if (f === 5) {
    const g = [
      [50, 34],
      [32, 40],
      [68, 40],
      [22, 57],
      [42, 56],
      [61, 56],
      [79, 57],
      [33, 74],
      [52, 74],
      [70, 73],
      [51, 90],
    ];
    return (
      <svg
        viewBox="-2 -10 104 112"
        width={s}
        height={s * 1.07}
        className={`frt ${cl}`}
        role="img"
        aria-label={n || 'Fruta'}
      >
        {g.map(([x, y], i) => (
          <g key={i} stroke={ln} strokeLinecap="round">
            <circle cx={x} cy={y} r="13" fill={i % 3 === 1 ? c[1] : c[0]} strokeWidth="2.6" />
            <path d={esp(x, y, 8.5, i % 2 ? 1 : -1)} fill="none" strokeWidth="2.200" />
          </g>
        ))}
        {folha}
      </svg>
    );
  }
  return (
    <svg
      viewBox="-2 -10 104 112"
      width={s}
      height={s * 1.07}
      className={`frt ${cl}`}
      role="img"
      aria-label={n || 'Fruta'}
    >
      <defs>
        <clipPath id={id}>
          <path d={FORMA[f]} />
        </clipPath>
      </defs>
      <path d={FORMA[f]} fill={c[0]} />
      <g clipPath={`url(#${id})`}>
        <path d="M0 0H42Q14 50 44 100H0z" fill="#ffffff" opacity=".16" />
        <path d="M64 0H100V100H52Q92 60 64 0z" fill="#000000" opacity=".14" />
        {pts.map(([x, y, q, d], i) => (
          <g key={i} fill="none" strokeLinecap="round">
            <path d={esp(x, y, q + 2.5, d)} stroke={ln} strokeWidth="5.600" opacity=".55" />
            <path d={esp(x, y, q + 2, d)} stroke={c[1]} strokeWidth="3.400" />
          </g>
        ))}
      </g>
      <path d={FORMA[f]} fill="none" stroke={ln} strokeWidth="3" />
      {folha}
    </svg>
  );
};
/* ---------- bandeira do bando ---------- */
export interface Jl {
  cr: number;
  os: number;
  ad: number;
  ol: number;
  c: string;
  f: string;
}
export const JRN = {
  cr: ['Redonda', 'Queixuda', 'Quadrada', 'Magra', 'Coração', 'Felina'],
  os: ['Ossos em X', 'Espadas', 'Remos', 'Sem nada', 'Âncora', 'Garfo e faca'],
  ad: ['Nada', 'Lenço', 'Chapéu largo', 'Coroa', 'Bigodão', 'Chifres', 'Flor', 'Cartola'],
  ol: ['Fundos', 'Tapa-olho', 'Riscos', 'Estrelas', 'Bravos', 'Rindo'],
};
const CRN = [
  'M50 20C74 20 84 36 82 52C81 62 74 66 72 70V80H28V70C26 66 19 62 18 52C16 36 26 20 50 20z',
  'M50 18C72 18 80 32 78 48C77 58 70 62 70 70L66 90H34L30 70C30 62 23 58 22 48C20 32 28 18 50 18z',
  'M22 24H78Q84 26 83 34V58Q80 66 72 68V82H28V68Q20 66 17 58V34Q16 26 22 24z',
  'M50 14C66 14 74 28 72 46C71 58 66 62 65 72L62 90H38L35 72C34 62 29 58 28 46C26 28 34 14 50 14z',
  'M50 32C56 16 82 16 84 38C85 56 70 62 70 72V82H30V72C30 62 15 56 16 38C18 16 44 16 50 32z',
  'M22 12L38 24Q50 20 62 24L78 12Q86 34 82 52C81 62 74 66 72 70V80H28V70C26 66 19 62 18 52Q14 34 22 12z',
];
export const Jolly = ({ j, s = 120, nu }: { j: Jl; s?: number; nu?: boolean }) => {
  const c = j.c,
    l = j.f,
    osso = (a: number) => (
      <g key={a} transform={`rotate(${a} 50 56)`} fill={c} stroke={l} strokeWidth="2.400">
        <path d="M-14 52H114M-14 60H114" stroke="none" />
        <rect x="-10" y="51" width="120" height="10" />
        {[-11, 111].map((x) => (
          <g key={x}>
            <circle cx={x} cy="49" r="8" />
            <circle cx={x} cy="63" r="8" />
          </g>
        ))}
      </g>
    );
  return (
    <svg viewBox="-24 -14 148 134" width={s} height={s * 0.905} aria-hidden="true" className="jly">
      {!nu && <rect x="-24" y="-14" width="148" height="134" fill={l} />}
      {j.os === 0 && [38, -38].map(osso)}
      {j.os === 1 &&
        [40, -40].map((a) => (
          <g key={a} transform={`rotate(${a} 50 56)`} fill={c} stroke={l} strokeWidth="2">
            <path d="M-16 56L-4 50H86V62H-4z" />
            <rect x="86" y="42" width="7" height="28" rx="3" />
            <rect x="93" y="51" width="22" height="10" rx="4" />
          </g>
        ))}
      {j.os === 2 &&
        [40, -40].map((a) => (
          <g key={a} transform={`rotate(${a} 50 56)`} fill={c} stroke={l} strokeWidth="2">
            <rect x="0" y="52" width="114" height="8" />
            <path d="M8 46Q-14 44 -20 56Q-14 68 8 66z" />
          </g>
        ))}
      {j.os === 4 && (
        <g fill="none" stroke={c} strokeWidth="9" strokeLinecap="round">
          <path d="M50 -4V112M-6 76Q2 112 50 114Q98 112 106 76M-14 88L-6 74L10 84M114 88L106 74L90 84" />
        </g>
      )}
      {j.os === 5 && (
        <>
          <g transform="rotate(40 50 56)" fill={c} stroke={l} strokeWidth="2">
            <path
              d="M-14 48H14V52H4V55H14V59H4V62H14V66H-14Q-22 57 -14 48z"
              transform="scale(-1 1) translate(-6 0)"
            />
            <rect x="12" y="52" width="100" height="9" rx="4" />
          </g>
          <g transform="rotate(-40 50 56)" fill={c} stroke={l} strokeWidth="2">
            <path d="M-18 50Q20 42 36 50V62H-18z" />
            <rect x="36" y="51" width="78" height="9" rx="4" />
          </g>
        </>
      )}
      <path d={CRN[j.cr] ?? CRN[0]} fill={c} stroke={l} strokeWidth="3.500" />
      {j.ol === 0 && (
        <g fill={l}>
          <ellipse cx="37" cy="48" rx="10" ry="11" />
          <ellipse cx="63" cy="48" rx="10" ry="11" />
        </g>
      )}
      {j.ol === 1 && (
        <g fill={l}>
          <ellipse cx="37" cy="48" rx="10" ry="11" />
          <path d="M52 40H76L72 58Q63 64 56 58z" />
          <path d="M20 32L80 46" stroke={l} strokeWidth="4" />
        </g>
      )}
      {j.ol === 2 && (
        <g stroke={l} strokeWidth="6" strokeLinecap="round">
          <path d="M28 48H46M54 48H72" />
        </g>
      )}
      {j.ol === 3 && (
        <g fill={l}>
          {[37, 63].map((x) => (
            <path
              key={x}
              transform={`translate(${x} 48)`}
              d="M0 -13L3.500 -4H13L5.500 2L8 12L0 6L-8 12L-5.500 2L-13 -4H-3.500z"
            />
          ))}
        </g>
      )}
      {j.ol === 4 && (
        <g fill={l}>
          <path d="M26 38L48 47Q46 60 36 59Q26 56 26 38zM74 38L52 47Q54 60 64 59Q74 56 74 38z" />
        </g>
      )}
      {j.ol === 5 && (
        <g stroke={l} strokeWidth="6" strokeLinecap="round" fill="none">
          <path d="M27 52Q37 38 47 52M53 52Q63 38 73 52" />
        </g>
      )}
      <path d="M50 58L45 67H55z" fill={l} />
      <path
        d="M34 76H66M42 71V82M50 71V84M58 71V82"
        stroke={l}
        strokeWidth="3.200"
        strokeLinecap="round"
      />
      {j.ad === 1 && (
        <g fill={c} stroke={l} strokeWidth="3.500">
          <path d="M16 36Q18 8 50 8T84 36Q50 24 16 36z" />
          <path d="M82 34L104 28L98 44zM82 36L100 54L86 52z" />
        </g>
      )}
      {j.ad === 2 && (
        <g fill={c} stroke={l} strokeWidth="3.500">
          <path d="M-6 30Q50 14 106 30Q50 46 -6 30z" />
          <path d="M24 27Q24 -4 50 -4T76 27Q50 18 24 27z" />
          <path d="M24 24Q50 15 76 24" fill="none" strokeWidth="6" />
        </g>
      )}
      {j.ad === 3 && (
        <path
          d="M22 28L16 -4L34 12L50 -10L66 12L84 -4L78 28Q50 20 22 28z"
          fill={c}
          stroke={l}
          strokeWidth="3.500"
          strokeLinejoin="round"
        />
      )}
      {j.ad === 4 && (
        <path
          d="M50 66Q38 58 26 68Q10 78 2 62Q6 88 28 82Q42 80 50 72Q58 80 72 82Q94 88 98 62Q90 78 74 68Q62 58 50 66z"
          fill={c}
          stroke={l}
          strokeWidth="3.200"
        />
      )}
      {j.ad === 5 && (
        <g fill={c} stroke={l} strokeWidth="3.500">
          <path d="M26 28Q4 22 2 -8Q18 10 38 20zM74 28Q96 22 98 -8Q82 10 62 20z" />
        </g>
      )}
      {j.ad === 6 && (
        <g fill={c} stroke={l} strokeWidth="2.600">
          {seq(5, (i) => (
            <circle
              key={i}
              cx={78 + Math.cos(i * 1.257) * 10}
              cy={24 + Math.sin(i * 1.257) * 10}
              r="7.500"
            />
          ))}
          <circle cx="78" cy="24" r="5" fill={l} />
        </g>
      )}
      {j.ad === 7 && (
        <g fill={c} stroke={l} strokeWidth="3.500">
          <path d="M10 26Q50 14 90 26V32Q50 22 10 32z" />
          <path d="M26 22L30 -12H70L74 22Q50 14 26 22z" />
        </g>
      )}
    </svg>
  );
};
/** Distintivo da patente: mais listras e estrelas a cada promoção. */
export const Divisa = ({ p, s = 90 }: { p: number; s?: number }) => {
  const of = p >= 7,
    al = p >= 13,
    gd = !of && p > 3,
    li = of ? (al ? 1 : p - 6) : gd ? p - 3 : p,
    es = al ? p - 12 : 0;
  return (
    <svg viewBox="0 0 100 100" width={s} height={s} aria-hidden="true">
      <path
        d="M50 3L92 18V54Q90 82 50 97Q10 82 8 54V18z"
        fill="var(--f)"
        stroke="var(--ln)"
        strokeWidth="4"
      />
      <path
        d="M50 11L85 24V54Q83 76 50 88Q17 76 15 54V24z"
        fill="none"
        stroke="var(--g)"
        strokeWidth="2.500"
      />
      {al ? (
        <>
          <path d="M26 62H74V74H26z" fill="var(--g)" />
          {seq(es, (i) => (
            <path
              key={i}
              transform={`translate(${50 + (i - (es - 1) / 2) * (es > 3 ? 13.5 : 19)} ${es > 3 ? 40 : 42}) scale(${es > 3 ? 0.5 : 0.8})`}
              d="M0 -13L3.500 -4H13L5.500 2L8 12L0 6L-8 12L-5.500 2L-13 -4H-3.500z"
              fill="#fff"
            />
          ))}
        </>
      ) : of ? (
        seq(li, (i) => (
          <rect key={i} x="26" y={67 - i * 8.2} width="48" height="5" fill="var(--g)" />
        ))
      ) : li ? (
        seq(li, (i) => (
          <path
            key={i}
            d={`M26 ${72 - i * 12}L50 ${58 - i * 12}L74 ${72 - i * 12}`}
            fill="none"
            stroke={gd ? 'var(--g)' : '#fff'}
            strokeWidth="6"
            strokeLinejoin="round"
          />
        ))
      ) : (
        <circle cx="50" cy="50" r="9" fill="none" stroke="#fff" strokeWidth="5" />
      )}
    </svg>
  );
};
/* ---------- o tempo ---------- */
export function Clima({ k }: { k: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const e = cv.current,
      g = e?.getContext('2d');
    if (!e || !g || k === 'nada' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    let W = 0,
      H = 0,
      id = 0;
    const ta = () => {
      W = e.width = innerWidth;
      H = e.height = innerHeight;
    };
    ta();
    addEventListener('resize', ta);
    const N =
        (
          {
            gaivota: 6,
            brilho: 34,
            pena: 14,
            bolha: 34,
            areia: 60,
            neve: 80,
            petala: 34,
            nevoa: 0,
            fogos: 40,
            brasa: 44,
            folha: 20,
            chuva: 120,
            papel: 60,
          } as Record<string, number>
        )[k] ?? 0,
      A = Math.random,
      P = seq(Math.round(N * Math.min(1, innerWidth / 1100 + 0.25)), () => ({
        x: A() * W,
        y: A() * H,
        s: 0.5 + A(),
        f: A() * 6.28,
        c: Math.floor(A() * 4),
      }));
    let u = 0;
    const lp = (t: number) => {
      id = requestAnimationFrame(lp);
      if (t - u < 32 || document.hidden) return;
      u = t;
      g.clearRect(0, 0, W, H);
      for (const p of P) {
        const q = t / 1000;
        if (k === 'gaivota') {
          p.x += 0.6 * p.s;
          const y = p.y * 0.4 + Math.sin(q + p.f) * 12,
            a = Math.sin(q * 4 + p.f) * 7,
            z = 13 * p.s;
          g.strokeStyle = 'rgba(255,255,255,.95)';
          g.lineWidth = 3;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(p.x - z, y - a);
          g.quadraticCurveTo(p.x - z / 2, y - 8, p.x, y);
          g.quadraticCurveTo(p.x + z / 2, y - 8, p.x + z, y - a);
          g.stroke();
          if (p.x > W + 30) p.x = -30;
        } else if (k === 'chuva') {
          p.y += 15 * p.s + 8;
          p.x -= 3;
          g.strokeStyle = 'rgba(190,215,255,.42)';
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(p.x, p.y);
          g.lineTo(p.x + 5, p.y - 22 * p.s);
          g.stroke();
        } else if (k === 'bolha') {
          p.y -= 0.7 * p.s + 0.3;
          const x = p.x + Math.sin(q + p.f) * 9;
          g.strokeStyle = 'rgba(225,255,255,.7)';
          g.lineWidth = 1.8;
          g.beginPath();
          g.arc(x, p.y, 3 + p.s * 6, 0, 6.3);
          g.stroke();
        } else if (k === 'brasa') {
          p.y -= 0.8 * p.s + 0.3;
          const x = p.x + Math.sin(q * 1.5 + p.f) * 16;
          g.fillStyle = `rgba(255,${130 + p.c * 30},50,${0.45 + 0.4 * Math.sin(q * 5 + p.f)})`;
          g.beginPath();
          g.arc(x, p.y, 1.6 + p.s * 1.8, 0, 6.3);
          g.fill();
        } else if (k === 'brilho' || k === 'fogos') {
          g.fillStyle =
            k === 'fogos' ? ['#ffcf33', '#ff5da2', '#5ee6ff', '#ffffff'][p.c] : '#fff0c0';
          g.globalAlpha = Math.max(0, Math.sin(q * 1.6 + p.f)) * 0.85;
          const z = 2 + p.s * 3;
          g.beginPath();
          g.moveTo(p.x, p.y - z * 2);
          g.lineTo(p.x + z * 0.5, p.y);
          g.lineTo(p.x, p.y + z * 2);
          g.lineTo(p.x - z * 0.5, p.y);
          g.fill();
          g.globalAlpha = 1;
        } else if (k === 'areia') {
          p.x += 5 * p.s + 2;
          g.fillStyle = 'rgba(255,240,200,.5)';
          g.fillRect(p.x, p.y, 11 * p.s, 1.6);
          if (p.x > W) p.x = -20;
        } else {
          const v = k === 'neve' ? 0.9 : k === 'papel' ? 1.3 : 0.8;
          p.y += v * p.s + 0.25;
          const x = p.x + Math.sin(q * 0.9 + p.f) * 26;
          g.save();
          g.translate(x, p.y);
          g.rotate(q * (k === 'neve' ? 0 : 0.9) + p.f);
          g.fillStyle =
            k === 'neve'
              ? p.c
                ? '#fff'
                : '#ffc6da'
              : k === 'petala'
                ? p.c % 2
                  ? '#ffc6d8'
                  : '#f7a6c1'
                : k === 'folha'
                  ? ['#3a8f52', '#b8d050', '#2f7a48', '#e8b840'][p.c]
                  : k === 'papel'
                    ? ['#c1272d', '#1f6fc9', '#f2b632', '#fff'][p.c]
                    : '#fff';
          g.beginPath();
          if (k === 'neve') g.arc(0, 0, 1.5 + p.s * 2.2, 0, 6.3);
          else if (k === 'papel') g.rect(-4, -2.5, 8 * p.s, 5);
          else g.ellipse(0, 0, 8 * p.s, 3.4 * p.s, 0, 0, 6.3);
          g.fill();
          g.restore();
        }
        if (p.y > H + 24) {
          p.y = -20;
          p.x = A() * W;
        }
        if (p.y < -24) {
          p.y = H + 20;
          p.x = A() * W;
        }
      }
    };
    id = requestAnimationFrame(lp);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener('resize', ta);
    };
  }, [k]);
  return <canvas ref={cv} className="clima" aria-hidden="true" />;
}
