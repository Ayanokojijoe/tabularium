import {
  addCombatant,
  computeDerived,
  startCombat,
  updateCombatant,
  type CompiledTemplate,
  type SheetValues,
  type Tracker,
} from '@tabula/domain';
import {
  attributeOf,
  causesPanic,
  computedOf,
  isSynthetic,
  modifiersOf,
  numberOf,
  stressOf,
  successesOf,
  type PoolDie,
  type SkillId,
} from './rules';

type Random = () => number;
type Bonuses = Parameters<typeof computeDerived>[2];
const die = (random: Random) => 1 + Math.floor(random() * 6);

/** O teste que o Mestre faz por um personagem, sem a mesa saber. */
export function secretTest(
  compiled: CompiledTemplate,
  values: SheetValues,
  bonuses: Bonuses,
  skill: SkillId,
  random: Random,
): { successes: number; panic: boolean } {
  const derived = computeDerived(compiled, values, bonuses);
  const penalty = modifiersOf(values, skill).reduce(
    (sum, { optional, value }) => sum + (optional ? 0 : value),
    0,
  );
  const base = Math.max(
    1,
    computedOf(derived, `${attributeOf(skill)}_total`) + numberOf(values, skill) + penalty,
  );
  const stress = isSynthetic(values) ? 0 : stressOf(values);
  const dice: PoolDie[] = Array.from({ length: base + stress }, (_, index) => ({
    face: die(random),
    stress: index >= base,
  }));
  return { successes: successesOf(dice), panic: causesPanic(dice) };
}

/**
 * Tira a iniciativa de todos: uma carta de 1 a 10 para cada, sem repetir enquanto houver. A
 * carta 1 age primeiro, e a ordem da mesa vai do maior para o menor: a carta 1 entra como 10.
 */
export function drawInitiative(
  tracker: Tracker | null,
  players: readonly { id: string; name: string; userId: string }[],
  random: Random,
): Tracker {
  const fresh = startCombat(players);
  let next = tracker ?? fresh;
  for (const player of fresh.combatants) next = addCombatant(next, player);
  const cards = Array.from({ length: Math.max(10, next.combatants.length) }, (_, i) => i + 1)
    .map((card) => [random(), card] as const)
    .sort(([a], [b]) => a - b)
    .map(([, card]) => card);
  next.combatants.forEach(({ id }, index) => {
    next = updateCombatant(next, id, { initiative: cards[index] ?? 1 });
  });
  return next;
}
