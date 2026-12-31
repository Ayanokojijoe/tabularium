import type { Rolagem } from '@tabula/segunda-ordem';
import { useEffect, useState } from 'react';
import { useServices } from '@/app/services-context';
import { flushKit, openKit, type Kit } from './kit';

/** Abre a ficha para este dono. `null` enquanto carrega. */
export function useKit(owner: string): Kit | null {
  const { device } = useServices();
  const [opened, setOpened] = useState<{ owner: string; kit: Kit } | null>(null);
  const [failure, setFailure] = useState<unknown>(null);
  useEffect(() => {
    let current = true;
    openKit(device, owner).then(
      (kit) => current && setOpened({ owner, kit }),
      (error: unknown) => current && setFailure(error),
    );
    return () => {
      current = false;
      // A ficha guarda a última mudança ao sair; isto roda depois dela.
      queueMicrotask(() => void flushKit(device));
    };
  }, [device, owner]);
  // Quem mostra o erro é a página, como em qualquer parte do app que não carregou.
  if (failure) throw failure;
  return opened?.owner === owner ? opened.kit : null;
}

/** Leva as rolagens da folha para o registro da mesa. As do Mestre vão em segredo. */
export function useTableRolls(
  kit: Kit | null,
  {
    prefix = '',
    campaignId,
    secret = false,
  }: { prefix?: string; campaignId?: string; secret?: boolean },
) {
  const { session } = useServices();
  useEffect(() => {
    if (!kit) return;
    kit.ligaMesa(({ titulo, dados, soma }: Rolagem) => {
      const dice = dados.map(({ faces }) => `1d${faces}`).join('+');
      const rest = soma ? `${soma > 0 ? '+' : '-'}${Math.abs(soma)}` : '';
      void session.roll({
        label: prefix + titulo,
        expression: dice + rest || '0',
        rolled: dados.map(({ valor }) => valor),
        ...(campaignId !== undefined && { campaignId }),
        secret,
      });
    });
    return () => kit.ligaMesa(null);
  }, [kit, session, prefix, campaignId, secret]);
}
