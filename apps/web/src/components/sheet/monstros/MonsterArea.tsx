import type { Campaign, SystemTemplate } from '@tabula/domain';
import { useMemo } from 'react';
import { vacuoMonsters } from '../vacuo/monster-system';
import { MonsterStudio } from './Studio';

/** A área de monstros do sistema da campanha. */
export function MonsterArea({
  campaign,
  template,
}: {
  campaign: Campaign;
  template: SystemTemplate | undefined;
}) {
  const system = useMemo(() => vacuoMonsters(template), [template]);
  return <MonsterStudio campaign={campaign} system={system} />;
}
