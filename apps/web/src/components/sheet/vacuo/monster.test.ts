import { CreatureSchema, creatureProblems, type Creature } from '@tabula/domain';
import { describe, expect, it } from 'vitest';
import {
  blankMonster,
  dangerOf,
  DANGERS,
  drawEncounter,
  generateMonster,
  KIND_IDS,
  readMonster,
  rebuild,
  ROLES,
  THREATS,
  threatOf,
  weightOf,
  writeMonster,
} from './monster';

const DICE = [
  {
    id: 'Base',
    name: 'Dado',
    faces: [
      { label: '1', value: 0 },
      { label: '6', value: 1 },
    ],
  },
];
const LARVA: Creature = {
  id: 'larva',
  name: 'Larva',
  kind: 'Predadores',
  hp: 2,
  stats: [
    { label: 'Armadura', value: '0' },
    { label: 'Velocidade', value: 'Rápido' },
    { label: 'Mobilidade', value: '10 dados' },
  ],
  attacks: [
    { id: 'a', name: 'Saltar', roll: '8dBase', notes: 'Some dentro da roupa.' },
    { id: 'b', name: 'Quieta', type: 'passiva', notes: 'O detector não acusa.' },
  ],
  text: 'Procura um lugar quente.\n\n## Fraqueza\nFrio extremo.',
};

describe('criaturas do Vácuo', () => {
  it('toda combinação gera uma criatura válida, que volta igual', () => {
    for (const kind of KIND_IDS)
      for (const { id: role } of ROLES)
        for (const level of THREATS) {
          const creature = writeMonster(generateMonster({ id: 'x', level, kind, role, name: '' }));
          expect(CreatureSchema.safeParse(creature).success).toBe(true);
          expect(creatureProblems(creature, undefined, DICE)).toEqual([]);
          expect(threatOf(creature)).toBe(level);
          expect(writeMonster(readMonster(creature))).toEqual(creature);
        }
  });

  it('abre uma criatura do sistema sem perder nada', () => {
    const monster = readMonster(LARVA);
    expect(monster).toMatchObject({
      threat: 1,
      role: '',
      speed: 'Rápido',
      skills: { Mobilidade: '10', Observação: '' },
      weakness: 'Frio extremo.',
      story: 'Procura um lugar quente.',
    });
    expect(writeMonster(monster)).toMatchObject({
      hp: 2,
      attacks: LARVA.attacks,
      text: LARVA.text,
    });
  });

  it('a ameaça maior tem números maiores e guarda os textos', () => {
    const small = { ...blankMonster({ id: 'x', level: 1, kind: '', role: '', name: 'Eco' }) };
    const big = rebuild({ ...small, weakness: 'Sal.' }, 5);
    expect(Number(big.hp)).toBeGreaterThan(Number(small.hp));
    expect(Number(big.attacks[0]?.dice)).toBeGreaterThan(Number(small.attacks[0]?.dice));
    expect(big).toMatchObject({ name: 'Eco', weakness: 'Sal.', threat: 5 });
  });

  it('sorteia um encontro do perigo pedido', () => {
    const pool = THREATS.map((level) => ({ level, kind: 'Predadores' }));
    for (const [danger] of DANGERS) {
      const drawn = drawEncounter(pool, danger, 4);
      const total = drawn.reduce((sum, { one, count }) => sum + weightOf(one.level) * count, 0);
      expect(dangerOf(total, 4)).toBe(danger);
    }
    expect(drawEncounter([], 'Tenso', 4)).toEqual([]);
  });
});
