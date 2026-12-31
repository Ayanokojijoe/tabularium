import type { Campaign, SystemTemplate } from '@tabula/domain';
import { useMemo } from 'react';
import { pathfinderMonsters } from '../pathfinder/monster-system';
import { PATHFINDER_TEMPLATE_ID } from '../pathfinder/rules';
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
  const system = useMemo(
    () =>
      campaign.templateRef.id === PATHFINDER_TEMPLATE_ID
        ? pathfinderMonsters(template)
        : vacuoMonsters(template),
    [campaign.templateRef.id, template],
  );
  return <MonsterStudio campaign={campaign} system={system} />;
}
