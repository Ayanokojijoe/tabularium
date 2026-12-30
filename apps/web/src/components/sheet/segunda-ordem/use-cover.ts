import type { CharacterSheet } from '@tabula/domain';
import type { Capa } from '@tabula/segunda-ordem/capa';
import { useEffect, useMemo, useState } from 'react';
import { savedSheet } from './character';
import { SEGUNDA_ORDEM_TEMPLATE_ID } from './template-id';

type Read = (saved: string) => Capa;
let read: Read | undefined;

/** A cor, a letra e o fundo que a pessoa escolheu na folha. Só baixa isso se houver uma ficha destas. */
export function useCover(sheet: Pick<CharacterSheet, 'templateRef' | 'values'>): Capa | null {
  const mine = sheet.templateRef.id === SEGUNDA_ORDEM_TEMPLATE_ID;
  const [ready, setReady] = useState<Read | undefined>(() => read);
  useEffect(() => {
    if (!mine || ready) return;
    let current = true;
    import('@tabula/segunda-ordem/capa').then(
      ({ capaDe }) => {
        read = capaDe;
        if (current) setReady(() => capaDe);
      },
      // Sem ela, o cartão continua o comum.
      (error: unknown) => console.error('A capa da Segunda Ordem não carregou', error),
    );
    return () => {
      current = false;
    };
  }, [mine, ready]);
  const { values } = sheet;
  return useMemo(() => (mine && ready ? ready(savedSheet(values)) : null), [mine, ready, values]);
}
