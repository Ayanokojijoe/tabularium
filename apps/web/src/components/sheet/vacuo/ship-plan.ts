import { textOf } from './rules';
import type { SheetValues } from '@tabula/domain';

/** Os desenhos de nave. Cada modelo de nave tem o seu; a tripulação pode trocar. */
export const SHIP_SHAPES = [
  ['cargueiro', 'Cargueiro'],
  ['militar', 'Militar'],
  ['modulo', 'Módulo de pouso'],
  ['estacao', 'Estação em anel'],
] as const;
export type ShipShape = (typeof SHIP_SHAPES)[number][0];

const BY_MODEL: Record<string, ShipShape> = {
  'Transporte de tropa': 'militar',
  'Nave de exploração': 'militar',
  'Módulo de pouso': 'modulo',
  'Bote de fuga': 'modulo',
};

export function shapeOf(values: SheetValues): ShipShape {
  const chosen = SHIP_SHAPES.find(([id]) => id === textOf(values, 'nave_planta'));
  return chosen?.[0] ?? BY_MODEL[textOf(values, 'nave_modelo')] ?? 'cargueiro';
}

export interface Point {
  x: number;
  y: number;
}
/** Um compartimento na planta: o contorno, o meio e a largura que o nome pode ocupar. */
export interface PlanRoom extends Point {
  path: string;
  width: number;
}
export interface Plan {
  width: number;
  height: number;
  engine: PlanRoom;
  bridge: PlanRoom;
  rooms: PlanRoom[];
  /** O casco, por fora de tudo, e os detalhes só em traço. */
  hull: string;
  details: string[];
  /** As saídas do motor, acesas quando ele empurra a nave. */
  exhausts: string[];
  /** O corredor, por dentro do casco. */
  hall: string;
  /** Pontos do casco onde aparecem os rombos. */
  breaches: Point[];
}

const n = (value: number) => Number(value.toFixed(1));
const polygon = (points: readonly (readonly [number, number])[]) =>
  `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;
const box = (x: number, y: number, width: number, height: number, cut = 0): PlanRoom => ({
  path: polygon([
    [x + cut, y],
    [x + width - cut, y],
    [x + width, y + cut],
    [x + width, y + height - cut],
    [x + width - cut, y + height],
    [x + cut, y + height],
    [x, y + height - cut],
    [x, y + cut],
  ]),
  x: x + width / 2,
  y: y + height / 2,
  width,
});

/** Naves compridas: um corredor no meio, compartimentos dos dois lados, máquinas atrás. */
function longPlan(shape: Exclude<ShipShape, 'estacao'>, count: number): Plan {
  // Até oito, uma fileira de cada lado do corredor; depois, duas.
  const perSide = count > 8 ? 2 : 1;
  const columns = Math.max(shape === 'modulo' ? 1 : 2, Math.ceil(count / (perSide * 2)));
  const gap = 8;
  const hall = 30;
  const width = shape === 'modulo' ? 170 : 150;
  const height = perSide === 1 ? 104 : 80;
  const left = 250;
  const top = 90;
  const half = perSide * (height + gap);
  const middle = top + half + hall / 2;
  const right = left + columns * (width + gap) - gap;
  const bottom = middle + hall / 2 + half;
  const rows = Array.from({ length: perSide * 2 }, (_, row) =>
    row < perSide
      ? middle - hall / 2 - gap - height - (perSide - 1 - row) * (height + gap)
      : middle + hall / 2 + gap + (row - perSide) * (height + gap),
  );
  // De fora para dentro: o começo da lista fica junto do corredor, perto da ponte.
  const order = perSide === 1 ? [0, 1] : [1, 2, 0, 3];
  const rooms = Array.from({ length: count }, (_, index) => {
    const row = rows[order[index % order.length] ?? 0] ?? top;
    const column = columns - 1 - Math.floor(index / order.length);
    return box(left + column * (width + gap), row, width, height, 8);
  });
  const engine = box(left - 118, middle - 62, 106, 124, 14);
  const nose = shape === 'cargueiro' ? 118 : 150;
  const bridge: PlanRoom = {
    path: polygon([
      [right + 12, middle - 56],
      [right + nose * 0.6, middle - 46],
      [right + nose, middle - 14],
      [right + nose, middle + 14],
      [right + nose * 0.6, middle + 46],
      [right + 12, middle + 56],
    ]),
    x: right + nose * 0.46,
    y: middle,
    width: nose * 0.78,
  };
  const above = (points: readonly (readonly [number, number])[]) => [
    ...points,
    ...points.map(([x, y]) => [x, 2 * middle - y] as const).reverse(),
  ];
  const side =
    shape === 'cargueiro'
      ? ([
          [left - 134, middle - 78],
          [left - 24, middle - 78],
          [left - 24, top - 22],
          [left + 14, top - 40],
          [right - 40, top - 40],
          [right + 16, top - 10],
          [right + 16, middle - 74],
          [right + nose * 0.66, middle - 62],
          [right + nose + 18, middle - 18],
        ] as const)
      : shape === 'militar'
        ? ([
            [left - 134, middle - 74],
            [left - 60, middle - 84],
            [left - 40, top - 46],
            [left + 60, top - 34],
            [right + 6, top - 12],
            [right + nose * 0.7, middle - 58],
            [right + nose + 62, middle - 5],
          ] as const)
        : ([
            [left - 132, middle - 70],
            [left - 40, top - 8],
            [left - 6, top - 30],
            [right - 10, top - 30],
            [right + 40, top + 6],
            [right + nose + 14, middle - 26],
          ] as const);
  const mirror = (y: number) => 2 * middle - y;
  const nacelle = (y: number) =>
    polygon([
      [left - 176, y - 17],
      [left - 40, y - 24],
      [left + 6, y - 9],
      [left + 6, y + 9],
      [left - 40, y + 24],
      [left - 176, y + 17],
    ]);
  const wing = (up: boolean) => {
    const y = (value: number) => (up ? value : mirror(value));
    return polygon([
      [left - 20, y(top - 42)],
      [left - 110, y(top - 82)],
      [left + 40, y(top - 82)],
      [left + 150, y(top - 26)],
    ]);
  };
  const leg = (x: number, up: boolean) => {
    const y = (value: number) => (up ? value : mirror(value));
    return `M${n(x - 14)} ${n(y(top - 28))}L${n(x - 30)} ${n(y(top - 66))}M${n(x + 14)} ${n(y(top - 28))}L${n(x + 2)} ${n(y(top - 66))}M${n(x - 44)} ${n(y(top - 66))}H${n(x + 16)}`;
  };
  const details = [
    ...(shape === 'cargueiro'
      ? [nacelle(top - 26), nacelle(mirror(top - 26))]
      : shape === 'militar'
        ? [wing(true), wing(false)]
        : [
            leg(left + 30, true),
            leg(right - 30, true),
            leg(left + 30, false),
            leg(right - 30, false),
          ]),
  ];
  const breaches = Array.from({ length: 8 }, (_, index) => ({
    x: n(left + ((right - left) * ((index * 3) % 8) + 30) / 8),
    y: index % 2 === 0 ? top - 26 : mirror(top - 26),
  }));
  return {
    width: right + nose + 70,
    height: bottom + 90 + (bottom - mirror(top)),
    engine,
    bridge,
    rooms,
    hull: polygon(above(side)),
    details,
    exhausts: [-34, 0, 34].map((y) => `M${n(left - 134)} ${n(middle + y - 13)}l-24 -7v40l24 -7Z`),
    hall: `M${n(left)} ${n(middle - 6)}H${n(right)}M${n(left)} ${n(middle + 6)}H${n(right)}`,
    breaches,
  };
}

/** Estação: os compartimentos em anel, com a ponte e o reator no miolo. */
function ringPlan(count: number): Plan {
  const center = { x: 380, y: 330 };
  const slots = Math.max(6, count);
  // Com muitos compartimentos o anel fica mais fino e mais largo por fora.
  const inner = slots > 10 ? 158 : 138;
  const outer = 262;
  const at = (radius: number, angle: number) =>
    `${n(center.x + radius * Math.cos(angle))} ${n(center.y + radius * Math.sin(angle))}`;
  const step = (2 * Math.PI) / slots;
  const rooms = Array.from({ length: count }, (_, index) => {
    const start = index * step - Math.PI / 2 - step / 2 + 0.025;
    const end = start + step - 0.05;
    const middle = (start + end) / 2;
    const radius = (inner + outer) / 2 + 4;
    return {
      path: `M${at(inner, start)}L${at(outer, start)}A${outer} ${outer} 0 0 1 ${at(outer, end)}L${at(inner, end)}A${inner} ${inner} 0 0 0 ${at(inner, start)}Z`,
      x: n(center.x + radius * Math.cos(middle)),
      y: n(center.y + radius * Math.sin(middle)),
      width: Math.min(120, radius * step - 14),
    };
  });
  const hub = 94;
  const half = (up: boolean): PlanRoom => ({
    path: `M${center.x - hub} ${center.y + (up ? -5 : 5)}A${hub} ${hub} 0 0 ${up ? 1 : 0} ${center.x + hub} ${center.y + (up ? -5 : 5)}Z`,
    x: center.x,
    y: center.y + (up ? -42 : 42),
    width: 130,
  });
  const ring = (radius: number) =>
    `M${center.x - radius} ${center.y}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`;
  return {
    width: 760,
    height: 660,
    engine: half(false),
    bridge: half(true),
    rooms,
    hull: ring(outer + 18),
    hall: [
      ring(inner - 10),
      ...[0, 1, 2, 3].map((index) => {
        const angle = (index * Math.PI) / 2 + Math.PI / 4;
        return `M${at(hub + 4, angle - 0.09)}L${at(inner - 10, angle - 0.06)}M${at(hub + 4, angle + 0.09)}L${at(inner - 10, angle + 0.06)}`;
      }),
    ].join(''),
    exhausts: [],
    details: [
      // Painéis solares.
      ...[-1, 1].map(
        (side) =>
          `M${center.x + side * (outer + 18)} ${center.y}h${side * 16}M${center.x + side * (outer + 34)} ${center.y - 70}h${side * 46}v140h${-side * 46}ZM${center.x + side * (outer + 34)} ${center.y - 24}h${side * 46}M${center.x + side * (outer + 34)} ${center.y + 24}h${side * 46}`,
      ),
    ],
    breaches: Array.from({ length: 8 }, (_, index) => {
      const angle = ((index * 3) % 8) * (Math.PI / 4) + 0.35;
      return {
        x: n(center.x + (outer + 18) * Math.cos(angle)),
        y: n(center.y + (outer + 18) * Math.sin(angle)),
      };
    }),
  };
}

export const planOf = (shape: ShipShape, count: number): Plan =>
  shape === 'estacao' ? ringPlan(count) : longPlan(shape, count);

/** O nome em até três linhas que cabem na largura. */
export function wrapLabel(label: string, width: number, size: number): string[] {
  const limit = Math.max(6, Math.floor(width / (size * 0.56)));
  const lines: string[] = [];
  for (const word of label.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + word.length + 1 <= limit) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else lines.push(word);
  }
  const kept = lines.slice(0, 3);
  return kept.map((line, index) =>
    line.length > limit || (index === 2 && lines.length > 3)
      ? `${line.slice(0, Math.max(3, limit - 1))}…`
      : line,
  );
}
