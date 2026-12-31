import {
  boardShip,
  type CompiledTemplate,
  type DerivedValues,
  type SheetValues,
} from '@tabula/domain';
import { useEffect } from 'react';
import { useServices } from '@/app/services-context';
import { computedOf, textOf } from './rules';

/** O personagem sobe no navio da campanha, e o bando vê o nome e a profissão dele. */
export function useBoarding({
  campaignId,
  compiled,
  values,
  derived,
  name,
}: {
  campaignId: string | undefined;
  compiled: CompiledTemplate;
  values: SheetValues;
  derived: DerivedValues;
  name: string;
}) {
  const { ship } = useServices();
  const field = compiled.fieldsById.get('profissao');
  const chosen = textOf(values, 'profissao');
  const role =
    (field?.type === 'select' && field.options.find((o) => o.value === chosen)?.label) || '';
  const spirit = computedOf(derived, 'esp_mod');
  useEffect(() => {
    if (!campaignId) return;
    void ship
      .change(campaignId, (current, actor) => boardShip(current, actor, { name, role, spirit }))
      .catch((error: unknown) => console.error('Falha ao subir no navio', error));
  }, [ship, campaignId, name, role, spirit]);
}
