import {
  computeDerived,
  CREATURE_HP_MAX,
  INITIATIVE_RANGE,
  initiativeExpression,
  nextTurn,
  summaryResources,
  updateCombatant,
  type Campaign,
  type CharacterSheet,
  type CompiledTemplate,
} from '@tabula/domain';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { useServices } from '@/app/services-context';
import { turnKitOf } from './turn-kit';
import { useLiveSession } from './use-live-session';

/** Com o que uma ficha entra no combate: o primeiro recurso do resumo dela e a iniciativa. */
export function combatStart(
  sheet: Pick<CharacterSheet, 'values' | 'bonuses'>,
  compiled: CompiledTemplate,
) {
  const derived = computeDerived(compiled, sheet.values, sheet.bonuses);
  const [life] = summaryResources(compiled, sheet.values, derived);
  const max = Math.min(CREATURE_HP_MAX, Math.trunc(life?.max ?? 0));
  return {
    initiative:
      turnKitOf(compiled.template.id)?.initiative ??
      initiativeExpression(compiled, sheet.values, derived),
    hp:
      life && max >= 1
        ? { value: Math.max(0, Math.min(max, Math.trunc(life.current))), max }
        : undefined,
  };
}

export const clampInitiative = (value: number) =>
  Math.max(-INITIATIVE_RANGE, Math.min(INITIATIVE_RANGE, value));

const NONE: readonly CharacterSheet[] = [];
/** As fichas deste aparelho que o Mestre pode pôr no combate, com os NPCs da campanha antes. */
export function useCombatSheets(campaign: Campaign): readonly CharacterSheet[] {
  const { campaigns } = useServices();
  const sheets = useLiveQuery(() => campaigns.compatibleSheets(campaign), [campaigns, campaign]);
  if (!sheets) return NONE;
  const isNpc = ({ id }: CharacterSheet) => campaign.npcs?.includes(id) ?? false;
  return [...sheets.filter(isNpc), ...sheets.filter((sheet) => !isNpc(sheet))];
}

/** Rola a iniciativa dos jogadores que ainda não rolaram e, na preparação, começa o combate. */
export function useMissingInitiatives(campaignId: string, compiled: CompiledTemplate | undefined) {
  const { session } = useServices();
  const live = useLiveSession();
  const tracker = live.kind === 'mestre' && live.campaignId === campaignId ? live.initiative : null;
  const missing =
    live.kind !== 'mestre' || !tracker || !compiled
      ? []
      : tracker.combatants.flatMap((one) => {
          const sheet = live.players.find(({ sheetId }) => sheetId === one.id)?.sheet;
          const expression =
            one.kind === 'jogador' && one.initiative === 0 && sheet
              ? combatStart(sheet, compiled).initiative
              : undefined;
          return expression ? [{ id: one.id, name: one.name, expression }] : [];
        });
  const roll = async () => {
    const rolled = new Map<string, number>();
    for (const { id, name, expression } of missing) {
      const result = await session.roll({ label: `Iniciativa: ${name}`, expression });
      if (!result.ok) {
        toast.error('Não foi possível rolar', { description: result.error.message });
        return;
      }
      rolled.set(id, clampInitiative(result.value.result.total));
    }
    const result = session.updateInitiative(campaignId, (now) => {
      if (!now) return now;
      // Quem rolou por conta própria enquanto isso fica com o que tirou.
      const next = now.combatants.reduce((tracker, { id, initiative }) => {
        const value = rolled.get(id);
        return value === undefined || initiative !== 0
          ? tracker
          : updateCombatant(tracker, id, { initiative: value });
      }, now);
      return next.phase === 'preparando' ? nextTurn(next) : next;
    });
    if (!result.ok)
      toast.error('Não foi possível alterar o combate', { description: result.error.message });
  };
  return { missing: missing.length, roll };
}
