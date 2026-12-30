import type { DaMesa, Mesa } from '@tabula/chamado-de-cthulhu';
import { CREATURE_HP_MAX, type Combatant, type Tracker } from '@tabula/domain';

interface Seat {
  sheetId: string;
  userId: string;
}

/** A cena do Guardião como a ordem de turno que os jogadores veem: age antes quem tem mais DES. */
export function trackerOf(
  table: Mesa,
  sheets: readonly DaMesa[],
  seats: readonly Seat[],
): Tracker | null {
  if (!table.vis || table.ps.length === 0) return null;
  const present = table.ps
    .map((one) => ({ one, sheet: sheets.find(({ id }) => id === one.ficha)?.f }))
    .sort((a, b) => b.one.des - a.one.des);
  const combatants = present.map(({ one, sheet }): Combatant => {
    const seat = seats.find(({ sheetId }) => sheetId === one.ficha);
    const hp = Math.max(0, Math.min(CREATURE_HP_MAX, Math.trunc(sheet?.pv ?? one.pv)));
    const most = one.b ? Math.floor((one.b.a.con + one.b.a.tam) / 10) : hp;
    return {
      id: seat?.sheetId ?? one.id,
      name: (sheet?.nome || one.n).trim().slice(0, 80) || 'Sem nome',
      initiative: Math.min(999, Math.trunc(one.des)),
      hidden: false,
      ...(seat
        ? { kind: 'jogador', userId: seat.userId }
        : { kind: 'npc', hp: { value: hp, max: Math.max(1, hp, most) } }),
    };
  });
  const active = combatants[table.vez];
  return table.rod > 0 && active
    ? { phase: 'combate', round: table.rod, activeId: active.id, combatants }
    : { phase: 'preparando', round: 1, activeId: null, combatants };
}

/**
 * O jogador pode terminar a vez dele pela tela do combate: a cena do Guardião acompanha. Devolve a
 * mesma mesa se nada mudou.
 */
export function followTracker(
  table: Mesa,
  tracker: Tracker,
  sheets: readonly DaMesa[],
  seats: readonly Seat[],
): Mesa {
  const mine = trackerOf(table, sheets, seats);
  if (mine?.phase !== 'combate' || tracker.phase !== 'combate') return table;
  const turn = mine.combatants.findIndex(({ id }) => id === tracker.activeId);
  return turn < 0 || (turn === table.vez && tracker.round === table.rod)
    ? table
    : { ...table, vez: turn, rod: tracker.round };
}
