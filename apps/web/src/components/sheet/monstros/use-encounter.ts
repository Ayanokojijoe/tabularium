import type { CreatureOrigin } from '@tabula/domain';
import { useEffect, useState } from 'react';
import type { Version } from './system';

/** Uma linha do encontro: a criatura, se é elite ou fraca, e quantas. */
export interface Entry {
  origin: CreatureOrigin;
  id: string;
  kind: Version;
  count: number;
}
export interface Draft {
  players: number | null;
  level: number | null;
  entries: Entry[];
}
const EMPTY: Draft = { players: null, level: null, entries: [] };

/** O encontro fica neste aparelho: o Mestre o monta antes da sessão. */
export function useEncounter(campaignId: string) {
  const key = `tabularium:encontro:${campaignId}`;
  const [draft, setDraft] = useState<Draft>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<Draft> | null;
      return saved && Array.isArray(saved.entries) ? { ...EMPTY, ...saved } : EMPTY;
    } catch {
      return EMPTY;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(draft));
    } catch {
      // Sem armazenamento, o encontro vale só enquanto a página está aberta.
    }
  }, [key, draft]);
  return [draft, setDraft] as const;
}
