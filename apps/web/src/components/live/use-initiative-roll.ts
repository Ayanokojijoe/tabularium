import { toast } from 'sonner';
import { useServices } from '@/app/services-context';
import { useDiceSettings } from './use-dice-table';

/** Rola a iniciativa do jogador: o valor entra sozinho na ordem do Mestre. */
export function useInitiativeRoll() {
  const { session } = useServices();
  // Com os dados 3D, as rolagens já aparecem na mesa de dados: sem aviso repetido.
  const { enabled: tray } = useDiceSettings();
  return async (expression: string) => {
    const result = await session.roll({ label: 'Iniciativa', expression, purpose: 'iniciativa' });
    if (!result.ok) toast.error('Não foi possível rolar', { description: result.error.message });
    else if (!tray) toast(`Iniciativa: ${result.value.result.total}`);
  };
}
