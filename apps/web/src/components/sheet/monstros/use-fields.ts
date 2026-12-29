import type { Creature } from '@tabula/domain';
import { useState } from 'react';

/**
 * Os campos que a pessoa escreve, por cima da criatura guardada. O texto fica como foi digitado
 * ("+", "2d"); um Desfazer, ou outra mudança de fora, lê a criatura de novo.
 */
export function useFields<T>(
  creature: Creature,
  read: (creature: Creature) => T,
  write: (fields: T) => Creature,
  onChange: (next: Creature, key: string) => void,
) {
  const [state, setState] = useState(() => ({ creature, fields: read(creature) }));
  let { fields } = state;
  if (state.creature !== creature) {
    fields = read(creature);
    setState({ creature, fields });
  }
  return [
    fields,
    /** `key` igual à anterior junta as mudanças num Desfazer só. */
    (key: string, next: T) => {
      const written = write(next);
      setState({ creature: written, fields: next });
      onChange(written, key);
    },
  ] as const;
}
