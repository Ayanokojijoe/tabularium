import { MesaDeOblivio, type DaMesa, type Ficha, type Mesa } from '@tabula/oblivio';
import type { Campaign } from '@tabula/domain';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useServices } from '@/app/services-context';
import { useLiveSession } from '@/components/live/use-live-session';
import { Opening } from '../Opening';
import { changesFrom } from '../saved-sheet';
import { useTableRoll } from '../use-table-roll';
import { SheetMemory } from './memory';
import { changesOf, TOO_BIG } from './saving';
import { followTracker, trackerOf } from './turn-order';
import { useGameMasterTable, useMade } from './use-kept';

/** A mesa de Quem Narra: as Ameaças e o criador, as Personas guardadas e a cena. */
export function OblivioTable({
  campaign,
  open = 'am',
}: {
  campaign: Campaign;
  open?: 'am' | 'ce';
}) {
  const { session } = useServices();
  const live = useLiveSession();
  const [made, saveMade] = useMade();
  const [table, saveTable] = useGameMasterTable(campaign.id);
  const roll = useTableRoll({ campaignId: campaign.id, secret: true });
  const active = live.kind === 'mestre' && live.campaignId === campaign.id;
  const players = active ? live.players : null;

  const [memories] = useState(() => new Map<string, SheetMemory>());
  const sheets = useMemo(
    () =>
      (players ?? []).flatMap(({ sheetId, sheet }): DaMesa[] => {
        if (!sheet) return [];
        const memory = memories.get(sheetId) ?? new SheetMemory();
        memories.set(sheetId, memory);
        const read = memory.read(sheet.values, sheet.portrait?.src ?? '');
        return read ? [{ id: sheetId, f: read }] : [];
      }),
    [players, memories],
  );

  /** As Personas guardadas também podem estar na cena. */
  const present = useMemo(() => [...sheets, ...(made?.fi ?? [])], [sheets, made]);
  const initiative = active ? live.initiative : null;
  const now = useRef({ table, present, players });
  useEffect(() => {
    now.current = { table, present, players };
  }, [table, present, players]);
  useEffect(() => {
    const { table, present, players } = now.current;
    if (!initiative || !table?.vis) return;
    const next = followTracker(table, initiative, present, players ?? []);
    if (next !== table) saveTable(next);
  }, [initiative, saveTable]);

  if (!made || !table) return <Opening />;

  const changeTable = (next: Mesa) => {
    saveTable(next);
    if (!active || (!next.vis && !table.vis)) return;
    const result = session.updateInitiative(campaign.id, () =>
      trackerOf(next, present, players ?? []),
    );
    if (!result.ok) {
      toast.error('Não foi possível mostrar a ordem', { description: result.error.message });
    }
  };
  const changePlayer = (sheetId: string, sheet: Ficha) => {
    const now = players?.find((player) => player.sheetId === sheetId)?.sheet?.values;
    if (!now) return;
    const next = changesOf(sheet);
    if (!next) {
      toast.error('A ficha ficou grande demais', TOO_BIG);
      return;
    }
    memories.get(sheetId)?.keep({ ...now, ...next }, sheet);
    void (async () => {
      for (const [id, value] of changesFrom(now, next)) {
        const result = await session.setPlayerValue(campaign.id, sheetId, id, value);
        if (!result.ok) {
          toast.error('Não foi possível mudar a ficha', { description: result.error.message });
          return;
        }
      }
    })();
  };

  return (
    <MesaDeOblivio
      ponte={{
        mesa: table,
        aoMudarMesa: changeTable,
        fichas: sheets,
        aoMudarFicha: changePlayer,
        criado: made,
        aoCriar: saveMade,
        aoRolar: roll,
        mostravel: active,
        inicio: open,
      }}
    />
  );
}
