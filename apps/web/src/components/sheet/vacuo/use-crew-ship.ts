import {
  defaultValue,
  setShipFields,
  shipMates,
  shipValues,
  type CompiledTemplate,
  type FieldValue,
  type SheetValues,
} from '@tabula/domain';
import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useMemo } from 'react';
import { useServices } from '@/app/services-context';
import { useSheetEditing } from '../use-sheet-editing';
import { textOf, type Changes } from './rules';
import type { Aboard } from './ShipPlan';

/** Os campos da nave: os do sistema (`nave_…`, `sis_…`) e o lugar onde a história se passa. */
export const isShipField = (id: string): boolean => /^(nave|sis)_/.test(id);
const placeId = (userId: string) => `onde-${userId}`;

/** A nave da campanha: a mesma para toda a tripulação, ao vivo. */
export function useCrewShip(campaignId: string, compiled: CompiledTemplate) {
  const { ship: ships } = useServices();
  const ship = useLiveQuery(() => ships.get(campaignId), [ships, campaignId]);
  const persist = useCallback(
    async (fieldId: string, value: FieldValue) => {
      await ships.change(campaignId, (current, actor) =>
        setShipFields(current, actor, { [fieldId]: value }),
      );
    },
    [ships, campaignId],
  );
  const stored = useMemo((): SheetValues | undefined => {
    if (!ship) return undefined;
    const initial = compiled.template.fields.flatMap((field) => {
      const value = isShipField(field.id) ? defaultValue(field) : undefined;
      return value === undefined ? [] : [[field.id, value] as const];
    });
    return { ...Object.fromEntries(initial), ...shipValues(ship) };
  }, [ship, compiled]);
  const { values, onChange } = useSheetEditing(compiled, stored, persist);

  const crew: Aboard[] = ship
    ? shipMates(ship).map(({ id, name }) => ({ id, name, place: textOf(values, placeId(id)) }))
    : [];
  return {
    ready: ship !== undefined,
    /** Ninguém montou a nave ainda. */
    fresh: ship !== undefined && !ship.fields?.some(({ id }) => isShipField(id)),
    values,
    crew,
    onChange,
    apply: (changes: Changes) => {
      for (const [id, value] of Object.entries(changes)) onChange(id, value);
    },
    moveCrew: (userId: string, place: string) => onChange(placeId(userId), place),
  };
}
