import type { ListItem } from '@tabula/domain';
import { cn } from '@/lib/utils';
import { itemText } from './rules';
import { planOf, wrapLabel, type PlanRoom, type ShipShape } from './ship-plan';

export const ENGINE_ROOM = 'Casa de máquinas';
export const BRIDGE = 'Ponte';

/** Alguém a bordo. `onde` é o nome do compartimento. */
export interface Aboard {
  id: string;
  name: string;
  place: string;
}

export const ROOM_STATES: Record<string, string> = {
  escuro: 'Sem luz',
  'sem-ar': 'Sem ar',
  fogo: 'Pegando fogo',
  radiacao: 'Radiação',
  lacrado: 'Lacrado',
  contato: 'Contato',
  sangue: 'Com sangue',
};

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
const SHOWN = 4;

/** A nave em planta: casco, compartimentos com a situação de cada um, e quem está onde. */
export function ShipPlan({
  shape,
  rooms,
  people,
  hull,
  hullMax,
  engine,
  alert,
  marked,
  action,
  onRoom,
  onPlace,
}: {
  shape: ShipShape;
  rooms: readonly ListItem[];
  people: readonly Aboard[];
  hull: number;
  hullMax: number;
  /** O motor empurra a nave agora. */
  engine: boolean;
  alert: boolean;
  /** Compartimento já escolhido para trocar de lugar. */
  marked?: string | undefined;
  /** O que o toque faz, para quem usa leitor de tela. */
  action: string;
  onRoom: (room: ListItem) => void;
  /** Com alguém escolhido, o toque leva a pessoa: também à ponte e às máquinas. */
  onPlace?: ((place: string) => void) | undefined;
}) {
  const plan = planOf(shape, rooms.length);
  const breaches = Math.min(plan.breaches.length, Math.max(0, hullMax - hull));
  const cell = (
    room: PlanRoom,
    name: string,
    state: string,
    onClick: (() => void) | undefined,
    key: string,
  ) => {
    const here = people.filter(({ place }) => same(place, name));
    const note = ROOM_STATES[state];
    const lines = wrapLabel(name, room.width - 12, 15);
    const height = lines.length * 17 + (note ? 15 : 0) + (here.length > 0 ? 30 : 0);
    const top = room.y - height / 2 + 13;
    const tokens = here.slice(0, here.length > SHOWN ? SHOWN - 1 : SHOWN);
    const extra = here.length - tokens.length;
    const circles = tokens.length + (extra > 0 ? 1 : 0);
    return (
      <g
        key={key}
        className={cn('vc-sala', onClick && 'vc-sala-toque')}
        data-estado={state}
        data-marcada={marked === key || undefined}
        {...(onClick && {
          role: 'button',
          tabIndex: 0,
          'aria-label': `${name}${note ? `, ${note.toLowerCase()}` : ''}${
            here.length > 0 ? `. Aqui: ${here.map((person) => person.name).join(', ')}` : ''
          }. ${action}`,
          onClick,
          onKeyDown: (event: { key: string; preventDefault: () => void }) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            onClick();
          },
        })}
      >
        <path d={room.path} />
        <text x={room.x} y={top}>
          {lines.map((line, index) => (
            <tspan key={line} x={room.x} dy={index === 0 ? 0 : 17}>
              {line}
            </tspan>
          ))}
          {note && (
            <tspan className="vc-sala-nota" x={room.x} dy={16}>
              {note}
            </tspan>
          )}
        </text>
        {[
          ...tokens.map(({ id, name: who }) => [id, initials(who)] as const),
          ['+', `+${extra}`] as const,
        ]
          .slice(0, circles)
          .map(([id, label], index) => (
            <g
              key={id}
              className="vc-pessoa"
              transform={`translate(${room.x + (index - (circles - 1) / 2) * 27} ${top + height - 25})`}
            >
              <circle r="12" />
              <text y="4">{label}</text>
            </g>
          ))}
      </g>
    );
  };
  const fixed = (name: string) => (onPlace ? () => onPlace(name) : undefined);
  return (
    <div className="vc-planta" data-alerta={alert}>
      <svg
        viewBox={`0 0 ${Math.round(plan.width)} ${Math.round(plan.height)}`}
        role="group"
        aria-label={`Planta da nave. Casco ${hull} de ${hullMax}`}
        style={{ minWidth: `${Math.round(plan.width * 0.72)}px` }}
      >
        <g aria-hidden className="vc-planta-traco" data-motor={engine}>
          {plan.details.map((path) => (
            <path key={path} d={path} />
          ))}
          {plan.exhausts.map((path) => (
            <path key={path} className="vc-escape" d={path} />
          ))}
        </g>
        <path aria-hidden className="vc-casco" d={plan.hull} />
        <path aria-hidden className="vc-corredor" d={plan.hall} />
        {cell(plan.engine, ENGINE_ROOM, 'normal', fixed(ENGINE_ROOM), 'maquinas')}
        {rooms.map((room, index) => {
          const slot = plan.rooms[index];
          return (
            slot &&
            cell(
              slot,
              itemText(room, 'nome'),
              itemText(room, 'estado') || 'normal',
              onPlace ? () => onPlace(itemText(room, 'nome')) : () => onRoom(room),
              room.id,
            )
          );
        })}
        {cell(plan.bridge, BRIDGE, 'normal', fixed(BRIDGE), 'ponte')}
        <g aria-hidden className="vc-rombos">
          {plan.breaches.slice(0, breaches).map(({ x, y }) => (
            <path
              key={`${x},${y}`}
              d={`M${x - 15} ${y - 4}l9 -7 5 6 9 -8 8 9 -5 7 6 8 -12 1 -6 6 -5 -8 -9 0Z`}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
