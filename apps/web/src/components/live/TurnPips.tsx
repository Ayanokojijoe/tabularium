import { FRESH_TURN, toggleAction, type TurnSpent } from '@tabula/domain';
import { cn } from '@/lib/utils';
import type { TurnKit } from './turn-kit';

/**
 * As ações do turno de alguém no combate: cheia é livre, vazia é gasta. Com `onChange`, um
 * toque gasta ou devolve.
 */
export function TurnPips({
  kit,
  name,
  turn = FRESH_TURN,
  lost = 0,
  active,
  onChange,
}: {
  kit: TurnKit;
  name: string;
  turn?: TurnSpent | undefined;
  /** Ações que uma condição tirou. */
  lost?: number;
  /** Fora da vez, elas ficam apagadas. */
  active: boolean;
  onChange?: ((change: (turn: TurnSpent) => TurnSpent) => void) | undefined;
}) {
  const actions = kit.actions.slice(0, Math.max(0, kit.actions.length - lost));
  const left = actions.filter((_, slot) => !turn.spent.includes(slot)).length;
  const text = `Ações de ${name}: ${left} de ${kit.actions.length}${
    kit.reaction ? `, reação ${turn.reaction ? 'gasta' : 'livre'}` : ''
  }`;
  const pip = (label: string, spent: boolean, round: boolean, change: () => void) => {
    const mark = (
      <span
        aria-hidden
        className={cn(
          'block size-2.5 border-[1.5px] border-current',
          round ? 'rounded-full' : 'rotate-45 rounded-[2px]',
          !spent && 'bg-current',
        )}
      />
    );
    return onChange ? (
      <button
        key={label}
        type="button"
        className="grid size-6 place-items-center rounded-sm hover:bg-current/15"
        title={`${label}: ${spent ? 'gasta' : 'livre'}`}
        aria-label={`${label} de ${name}`}
        aria-pressed={!spent}
        onClick={change}
      >
        {mark}
      </button>
    ) : (
      <span key={label} className="grid size-[18px] place-items-center">
        {mark}
      </span>
    );
  };
  return (
    <span
      role={onChange ? 'group' : 'img'}
      aria-label={text}
      className={cn('flex shrink-0 items-center', !active && 'opacity-50')}
    >
      {actions.map((label, slot) =>
        pip(label, turn.spent.includes(slot), false, () =>
          onChange?.((now) => toggleAction(now, slot)),
        ),
      )}
      {kit.reaction &&
        pip('Reação', turn.reaction, true, () =>
          onChange?.((now) => ({ ...now, reaction: !now.reaction })),
        )}
    </span>
  );
}
